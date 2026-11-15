import pandas as pd
import numpy as np

from autogluon.timeseries import (
    TimeSeriesPredictor,
    TimeSeriesDataFrame
)

from sklearn.metrics import mean_absolute_error, mean_squared_error

from wattwise_baseline import load_hourly, TARGET


# Configuration
HORIZON = 24
MODEL_PATH = "AutogluonModels/chronos_bolt_finetuned_24h"


def main():

    print("Loading energy dataset...")

    df = load_hourly().copy()

    # Identify datetime column
    if isinstance(df.index, pd.DatetimeIndex):
        df = df.reset_index()
        df.rename(columns={df.columns[0]: "timestamp"}, inplace=True)

    else:
        datetime_cols = [
            col for col in df.columns
            if "date" in col.lower() or "time" in col.lower()
        ]

        if not datetime_cols:
            raise ValueError("Datetime column not found")

        df.rename(
            columns={datetime_cols[0]: "timestamp"},
            inplace=True
        )

    df["timestamp"] = pd.to_datetime(df["timestamp"])

    df = df.sort_values("timestamp")

    df = df.dropna(subset=[TARGET])

    print("Dataset shape:", df.shape)

    # Split chronologically
    train_df = df.iloc[:-HORIZON].copy()
    test_df = df.iloc[-HORIZON:].copy()

    train_df["item_id"] = "household"

    # Convert to AutoGluon format
    train_data = TimeSeriesDataFrame.from_data_frame(
    train_df,
    id_column="item_id",
    timestamp_column="timestamp"
)

# Explicitly set hourly frequency
    train_data = train_data.convert_frequency(freq="h")

    print("Training dataset ready")
    print("Training rows:", len(train_df))

    # Initialize predictor
    predictor = TimeSeriesPredictor(
        prediction_length=HORIZON,
        target=TARGET,
        eval_metric="MAE",
        path=MODEL_PATH,
        freq="h"
    )

    print("\nStarting Chronos-Bolt fine-tuning...")

    predictor.fit(
        train_data=train_data,

        hyperparameters={
         "Chronos": [
        {
            "model_path": "bolt_small",
            "fine_tune": True,
            "ag_args": {
                "name_suffix": "FineTuned"
            }
        }
    ]
},
time_limit=600,
enable_ensemble=False
    )

    print("\nFine-tuning completed!")

    # Generate predictions
    predictions = predictor.predict(train_data)

    predicted_values = predictions["mean"].values

    actual_values = test_df[TARGET].values

    # Evaluate
    mae = mean_absolute_error(
        actual_values,
        predicted_values
    )

    rmse = np.sqrt(
        mean_squared_error(
            actual_values,
            predicted_values
        )
    )

    print("\nFine-Tuned Chronos-Bolt Results")

    print("MAE:", round(mae, 4))
    print("RMSE:", round(rmse, 4))

    # Save results
    results = pd.DataFrame({
        "timestamp": test_df["timestamp"].values,
        "actual": actual_values,
        "predicted": predicted_values
    })

    results.to_csv(
        "chronos_finetuned_results.csv",
        index=False
    )

    print("\nResults saved to chronos_finetuned_results.csv")


if __name__ == "__main__":
    main()