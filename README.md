WattWise – Household Energy Consumption Forecasting and Anomaly Detection

Overview

WattWise is a machine learning-powered household energy consumption forecasting and anomaly detection application. It analyses historical electricity consumption data to predict future energy usage and identify unusual consumption patterns across monitored household circuits.

The application combines multiple forecasting techniques with anomaly detection and an interactive dashboard to help users understand energy consumption, compare model performance, and estimate electricity costs.

Key Features

- Electricity Consumption Forecasting: Predicts household electricity consumption for 24-hour and 96-hour horizons.
- Multiple Forecasting Models: Evaluates Seasonal Naive, XGBoost, XGBoost with Behaviour and Weather Features, LSTM, and Chronos-Bolt-Small.
- Chronos Zero-Shot Forecasting: Uses the pretrained Chronos-Bolt-Small model with the latest 168 hours of historical consumption data.
- Anomaly Detection: Uses Isolation Forest to identify unusual consumption patterns across three monitored circuits.
- Interactive Dashboard: Displays forecasts, model comparisons, consumption statistics, and anomaly information.
- Behaviour and Weather Features: Extends the XGBoost model with historical usage patterns and weather-related features.
- Electricity Bill Estimation: Estimates electricity costs using predicted consumption and a user-selected tariff.

---

Features

1. Electricity Consumption Forecasting

- Generates forecasts for 24-hour and 96-hour horizons.
- Uses Chronos-Bolt-Small for zero-shot forecasting.
- Uses the latest 168 hours of historical consumption as input to the Chronos workflow.
- Displays predicted electricity consumption through interactive charts.

2. Interactive Dashboard

The dashboard provides:

- Forecast visualisations.
- Forecast horizon selection.
- Average predicted consumption.
- Maximum predicted consumption.
- Minimum predicted consumption.
- Model comparison results.
- Anomaly detection information.

3. Model Comparison

Five forecasting approaches are evaluated:

1. Seasonal Naive
2. XGBoost
3. XGBoost with Behaviour and Weather Features
4. LSTM
5. Chronos-Bolt-Small

Model performance is evaluated using:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)

Results are presented for both 24-hour and 96-hour forecasting horizons.

4. Behaviour and Weather-Based Forecasting

The enhanced XGBoost model incorporates additional features, including:

- Hour of the day.
- Day of the week.
- Weekend indicator.
- Historical sub-metering information.
- Historical temperature.
- Historical relative humidity.

The purpose is to evaluate whether behavioural and weather-related features improve forecasting performance.

Note: The weather features are historical explanatory features. They are not live weather readings or future weather forecasts.

5. Anomaly Detection

WattWise uses the Isolation Forest algorithm to identify unusual electricity consumption patterns.

Anomaly detection is performed independently for three monitored circuits:

- Kitchen – Sub-metering 1.
- Laundry – Sub-metering 2.
- Water Heater / AC – Sub-metering 3.

The dashboard displays:

- Number of detected anomalies.
- Percentage of anomalous readings.
- Latest reading.
- Most recent anomaly timestamp and value.

The Isolation Forest configuration uses a contamination parameter of "0.02" and "random_state=42".

Note: These are broad circuit-level categories from the dataset. An anomaly does not confirm an appliance fault and does not identify an individual faulty appliance.

6. Consumption Analytics

The dashboard provides basic consumption analytics, including:

- Average predicted consumption.
- Maximum predicted consumption.
- Minimum predicted consumption.

7. Electricity Bill Estimation

The bill calculator allows users to enter an electricity tariff.

It estimates:

- Predicted electricity consumption in kWh.
- Estimated cost based on the selected tariff.
- Monthly projected electricity cost.

The monthly projection extrapolates average consumption over the selected forecast horizon to a 30-day period. It is an estimate, not an actual electricity bill.

---

Technology Stack

Frontend

- React.js
- Vite
- JavaScript
- CSS

Backend

- Python
- FastAPI
- Uvicorn
- PyTorch

Machine Learning and Data Processing

- Chronos-Bolt-Small
- XGBoost
- LSTM
- Seasonal Naive
- Isolation Forest
- Scikit-learn
- Pandas
- NumPy

Weather Data

- Open-Meteo Historical Weather API
- Historical temperature and relative humidity

---

Dataset

WattWise uses the Individual Household Electric Power Consumption Dataset from the UCI Machine Learning Repository.

Dataset: https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption

Dataset Description

- Contains household electricity consumption measurements.
- Covers December 2006 to November 2010.
- Contains approximately four years of measurements.
- Uses semicolon-separated values.
- Represents electricity consumption from a single household.

Important Attributes

Attribute| Description
Date| Measurement date
Time| Measurement time
Global_active_power| Global active power consumption
Global_reactive_power| Global reactive power
Voltage| Voltage measurement
Global_intensity| Global current intensity
Sub_metering_1| Kitchen-related electricity consumption
Sub_metering_2| Laundry-related electricity consumption
Sub_metering_3| Water heater / AC-related electricity consumption

The target variable for forecasting is "Global_active_power".

Weather Feature Extension

Historical temperature and relative humidity data were obtained from the Open-Meteo Historical Weather API.

Bengaluru weather data is used as a representative weather feature extension. The original household's geographical location is not verified, so this weather data should not be interpreted as the actual weather experienced by the household.

---

Model Evaluation Results

The following results represent the recorded model evaluation results.

24-Hour Forecasting

Model| MAE| RMSE
Seasonal Naive| 0.5375| 0.7924
XGBoost| 0.4512| 0.6115
XGBoost + Behaviour & Weather| 0.4500| 0.6116
LSTM| 0.4630| 0.6236
Chronos-Bolt-Small| 0.4358| 0.6340

96-Hour Forecasting

Model| MAE| RMSE
Seasonal Naive| 0.5693| 0.8231
XGBoost| 0.4707| 0.6322
XGBoost + Behaviour & Weather| 0.4685| 0.6313
LSTM| 0.4892| 0.6503
Chronos-Bolt-Small| 0.4565| 0.6571

Observations

- Chronos-Bolt-Small achieved the lowest MAE for both forecasting horizons.
- XGBoost achieved the lowest RMSE for the 24-hour horizon.
- XGBoost with Behaviour and Weather Features achieved the lowest RMSE for the 96-hour horizon.
- Adding behavioural and weather features resulted in a small improvement over the basic XGBoost model.

Evaluation note: Chronos-Bolt-Small uses a separate zero-shot forecasting workflow. Its results should be interpreted with care and not assumed to come from an identical evaluation split or experimental setup as every baseline model.

---

System Architecture

WattWise consists of a React frontend and a FastAPI backend.

Forecasting Workflow

1. The user opens the WattWise dashboard.
2. The frontend sends an HTTP request to the FastAPI backend.
3. The backend loads the historical household electricity consumption data.
4. The latest 168 hours of historical data are extracted for the Chronos zero-shot workflow.
5. The selected forecasting workflow generates predictions for the requested horizon.
6. The backend returns the forecast results as JSON.
7. The frontend displays the predictions and related analytics.

Anomaly Detection Workflow

1. The user opens the anomaly detection section.
2. The frontend sends a request to the "/anomalies" endpoint.
3. The backend loads the historical consumption data.
4. The three sub-metering attributes are extracted.
5. Isolation Forest is applied independently to each circuit.
6. Readings are classified as normal or anomalous.
7. Anomaly counts, percentages, and recent anomaly information are calculated.
8. The frontend displays the results.

---

API Endpoints

The FastAPI backend provides the following endpoints:

Method| Endpoint| Description
GET| "/"| Root endpoint
GET| "/health"| Backend health check
GET| "/models"| Returns available forecasting models
GET| "/predict?horizon=24"| Generates a 24-hour forecast
GET| "/predict?horizon=96"| Generates a 96-hour forecast
GET| "/anomalies"| Detects unusual consumption patterns

Interactive API documentation is available at:

"http://127.0.0.1:8001/docs"

---

Project Structure

energy-consumption-prediction/
│
├── backend/
│   ├── main.py
│   ├── wattwise_baseline.py
│   ├── download_weather.py
│   ├── weather_bengaluru.csv
│   ├── chronos_zero_shot.py
│   └── chronos_finetune.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── dataset/
├── baseline_results.csv
└── README.md

---

Installation and Setup

Prerequisites

- Python 3.12
- Node.js and npm
- Git

1. Clone the Repository

git clone <your-new-github-repository-url>
cd energy-consumption-prediction

2. Backend Setup

Create and activate a virtual environment:

python -m venv .venv

On Windows PowerShell:

.\.venv\Scripts\Activate.ps1

Install the required Python packages:

pip install fastapi uvicorn numpy pandas torch chronos-forecasting scikit-learn xgboost matplotlib

Start the backend server:

python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8001

The backend will be available at:

"http://127.0.0.1:8001"

API documentation:

"http://127.0.0.1:8001/docs"

3. Frontend Setup

Open a separate terminal and navigate to the frontend folder:

cd frontend

Install the frontend dependencies:

npm install

Start the development server:

npm run dev

The frontend will be available at:

"http://localhost:5173"

---

Limitations

- The application uses historical household electricity consumption data rather than live smart-meter readings.
- The dataset represents a single household.
- The original household's geographical location is not verified.
- Bengaluru weather data is used as a representative weather feature extension.
- Historical weather features do not provide future weather forecasts.
- Anomaly detection operates on broad sub-metering circuit categories rather than individual appliances.
- Anomaly detection identifies unusual readings but does not confirm equipment failure.
- The monthly electricity bill is an estimate based on the selected forecast horizon.
- The system is not currently a real-time IoT monitoring solution.

---

Future Enhancements

- Integration with live smart meters and IoT devices.
- Real-time electricity consumption monitoring.
- Individual appliance-level consumption analysis.
- Improved appliance fault investigation.
- Integration of future weather forecasts.
- Further evaluation and fine-tuning of forecasting models.
- Personalised energy-saving recommendations.
- More detailed consumption analytics and dashboards.

---

Project Purpose

WattWise aims to demonstrate how machine learning, time-series forecasting, anomaly detection, and web technologies can be combined to analyse household electricity consumption.

By bringing forecasting, anomaly detection, model evaluation, and estimated electricity costs into one application, WattWise provides an integrated approach to understanding household energy usage.

---

Author

Developed as an academic project.