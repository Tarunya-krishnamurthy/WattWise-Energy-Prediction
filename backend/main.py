from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import numpy as np
import torch
from chronos import BaseChronosPipeline
from sklearn.ensemble import IsolationForest
from .wattwise_baseline import load_hourly, TARGET, INPUT_LEN


app = FastAPI(
    title="WattWise Energy Prediction API",
    description="API for household energy consumption forecasting",
    version="1.0.0"
)

# Allow the React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Load Chronos only when a prediction is requested
pipeline = None


def get_pipeline():
    global pipeline

    if pipeline is None:
        device = "cuda" if torch.cuda.is_available() else "cpu"

        pipeline = BaseChronosPipeline.from_pretrained(
            "amazon/chronos-bolt-small",
            device_map=device,
            torch_dtype=torch.float32
        )

    return pipeline


@app.get("/")
def home():
    return {
        "message": "Welcome to WattWise Energy Prediction API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/models")
def get_models():
    return {
        "models": [
            "XGBoost",
            "LSTM",
            "Chronos-Bolt"
        ]
    }


@app.get("/predict")
def predict_energy(horizon: int = 24):

    if horizon not in [24, 96]:
        raise HTTPException(
            status_code=400,
            detail="Horizon must be either 24 or 96 hours"
        )

    try:
        # Load hourly household energy data
        df = load_hourly()
        series = df[TARGET].values

        # Get the latest 168 hours of historical consumption
        context = series[-INPUT_LEN:]

        # Convert historical values to a PyTorch tensor
        context_tensor = torch.tensor(
            context,
            dtype=torch.float32
        ).unsqueeze(0)

        # Load Chronos model
        model = get_pipeline()

        # Generate forecast
        quantiles, _ = model.predict_quantiles(
            context_tensor,
            prediction_length=horizon,
            quantile_levels=[0.5]
        )

        # Extract median predictions
        predictions = quantiles[0, :, 0].numpy().tolist()

        return {
            "model": "Chronos-Bolt-Small",
            "target": TARGET,
            "horizon": horizon,
            "input_length": INPUT_LEN,
            "historical":context[-24:].tolist(),
            "predictions": predictions
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
@app.get("/anomalies")
def detect_anomalies():

    try:
        df = load_hourly()

        circuits = {
            "Kitchen": "Sub_metering_1",
            "Laundry": "Sub_metering_2",
            "Water Heater / AC": "Sub_metering_3"
        }

        results = []

        for circuit_name, column in circuits.items():

            # Keep timestamps aligned with the readings
            readings = df[column].dropna()

            values = readings.values.reshape(-1, 1)

            model = IsolationForest(
                contamination=0.02,
                random_state=42
            )

            predictions = model.fit_predict(values)

            anomaly_indices = np.where(predictions == -1)[0]

            anomaly_count = len(anomaly_indices)
            total_count = len(values)

            latest_value = float(values[-1][0])

            # Find the most recent historical anomaly
            if anomaly_count > 0:
                latest_anomaly_index = anomaly_indices[-1]

                latest_anomaly_timestamp = (
                    readings.index[latest_anomaly_index].isoformat()
                )

                latest_anomaly_value = float(
                    values[latest_anomaly_index][0]
                )
            else:
                latest_anomaly_timestamp = None
                latest_anomaly_value = None

            status = (
                "Unusual consumption detected"
                if predictions[-1] == -1
                else "Normal"
            )

            results.append({
                "circuit": circuit_name,
                "latest_consumption": round(latest_value, 3),
                "status": status,
                "anomaly_count": anomaly_count,
                "total_readings": total_count,
                "anomaly_percentage": round(
                    (anomaly_count / total_count) * 100, 2
                ),
                "latest_anomaly_timestamp": latest_anomaly_timestamp,
                "latest_anomaly_value": (
                    round(latest_anomaly_value, 3)
                    if latest_anomaly_value is not None
                    else None
                )
            })

        return {
            "message": "Energy anomaly analysis completed",
            "method": "Isolation Forest",
            "results": results
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )