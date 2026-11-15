WattWise – Energy Consumption Prediction and Anomaly Detection System

WattWise is a machine learning-powered household energy consumption forecasting and anomaly detection application. It analyzes historical electricity usage to predict future energy consumption and identify unusual consumption patterns across monitored household circuits.

The system uses time-series forecasting models, including Chronos-Bolt-Small, XGBoost and LSTM, to generate 24-hour and 96-hour energy consumption forecasts.

It also incorporates behavioural and historical weather features into an enhanced XGBoost experiment and uses the Isolation Forest algorithm to detect unusual electricity consumption patterns.

The application provides an interactive dashboard where users can explore energy forecasts, compare model performance, analyze consumption patterns, detect unusual energy usage and estimate electricity bills.

---

Features

1. Energy Consumption Forecasting

- Predict household electricity consumption for the next 24 or 96 hours.
- Uses Chronos-Bolt-Small for zero-shot time-series forecasting.
- Processes the latest 168 hours of historical consumption as model input.

2. Interactive Dashboard

- Displays predicted electricity consumption through visual charts.
- Provides forecast horizon selection.
- Displays average, maximum and minimum predicted consumption.
- Provides an overview of energy consumption patterns.

3. Model Comparison

- Compares Seasonal Naive, XGBoost, XGBoost with Behaviour & Weather features, LSTM and Chronos-Bolt-Small.
- Evaluates forecasting performance using Mean Absolute Error (MAE) and Root Mean Squared Error (RMSE).
- Displays recorded evaluation results for 24-hour and 96-hour forecasting horizons.

4. Behaviour-Based and Weather-Enhanced Forecasting

- Incorporates historical sub-metering information.
- Uses time of day, day of week and weekend indicators.
- Includes historical temperature and relative humidity features.
- Evaluates whether additional behavioural and weather information improves forecasting performance.

5. Energy Anomaly Detection

- Uses the Isolation Forest algorithm to identify unusual electricity consumption readings.
- Analyzes three monitored household circuits:
  - Kitchen
  - Laundry
  - Water Heater / AC
- Displays the number of unusual readings.
- Calculates anomaly percentages.
- Displays the latest consumption reading.
- Shows the timestamp and consumption value of the most recent detected anomaly.

Note: An unusual reading indicates a consumption pattern that may require investigation. It does not confirm that an individual appliance is faulty. The monitored circuits represent groups of electrical loads rather than individual appliances.

6. Energy Analytics

- Displays average predicted consumption.
- Identifies maximum and minimum predicted consumption.
- Provides insights based on forecast results.

7. Electricity Bill Calculator

- Allows users to enter their electricity tariff.
- Calculates estimated electricity costs based on predicted consumption.
- Displays total predicted consumption in kWh.
- Projects monthly electricity consumption and estimated monthly bills based on the selected forecast.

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
- Historical temperature and relative humidity data representative of Bengaluru

---

Dataset

UCI Individual Household Electric Power Consumption Dataset

Source: https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption

The dataset contains measurements of household electricity consumption collected over approximately four years, from December 2006 to November 2010.

Important attributes include:

- Global_active_power
- Global_reactive_power
- Voltage
- Global_intensity
- Sub_metering_1
- Sub_metering_2
- Sub_metering_3

The target variable used for forecasting is "Global_active_power".

The sub-metering attributes represent electricity consumption across monitored household circuits.

Weather Dataset

Historical temperature and relative humidity data were obtained using the Open-Meteo Historical Weather API.

Bengaluru coordinates were used as a representative weather location because the electricity dataset does not provide a verified household location.

Weather information was incorporated into the enhanced XGBoost experiment as historical explanatory features. It is not a live weather forecast or a source of future weather predictions.

---

System Architecture

WattWise follows a frontend-backend architecture.

Forecasting Workflow

1. The React frontend provides the dashboard and user interface.
2. The frontend sends HTTP requests to the FastAPI backend.
3. The backend loads historical household electricity consumption data.
4. The latest 168 hours of consumption are extracted.
5. The Chronos-Bolt-Small model generates predictions for the selected forecasting horizon.
6. The backend returns predictions in JSON format.
7. The frontend displays forecasts through charts, analytics and bill calculations.

Anomaly Detection Workflow

1. The user opens the Energy Anomaly Detection section or selects Run Analysis.
2. The frontend sends a request to the FastAPI "/anomalies" endpoint.
3. The backend loads historical household electricity readings.
4. The system extracts the three sub-metering attributes.
5. Isolation Forest analyzes each monitored circuit independently.
6. The model classifies readings as normal or anomalous.
7. The backend calculates anomaly counts and percentages.
8. The most recent detected anomaly's timestamp and consumption value are extracted.
9. The results are returned to the React frontend and displayed on the dashboard.

---

Machine Learning Models

1. Seasonal Naive

A baseline forecasting approach that uses previously observed seasonal consumption values to predict future consumption.

2. XGBoost

An ensemble learning algorithm based on gradient-boosted decision trees. It is used to model relationships between historical electricity consumption and time-related features.

3. XGBoost with Behaviour & Weather

An enhanced XGBoost experiment incorporating:

- Hour of the day
- Day of the week
- Weekend indicator
- Historical sub-metering averages
- Temperature
- Relative humidity

The additional features are used to explore their relationship with electricity consumption.

4. LSTM

Long Short-Term Memory is a recurrent neural network architecture designed to learn sequential patterns in time-series data.

5. Chronos-Bolt-Small

A pretrained time-series forecasting model from Amazon that generates forecasts using historical context without requiring task-specific fine-tuning in the zero-shot inference workflow.

6. Isolation Forest

An unsupervised machine learning algorithm used for anomaly detection.

It identifies unusual observations by isolating data points that differ from the learned distribution of historical consumption readings.

The current implementation uses a contamination setting of 0.02 and a fixed random state of 42.

---

Model Evaluation

The forecasting models are evaluated using:

- MAE (Mean Absolute Error): Measures the average absolute difference between actual and predicted values.
- RMSE (Root Mean Squared Error): Measures the square root of the average squared prediction errors and gives greater weight to larger errors.

Lower MAE and RMSE values indicate better prediction accuracy.

24-Hour Forecast

Model| MAE| RMSE
Seasonal Naive| 0.5375| 0.7924
XGBoost| 0.4512| 0.6115
XGBoost + Behaviour & Weather| 0.4500| 0.6116
LSTM| 0.4630| 0.6236
Chronos-Bolt-Small| 0.4358| 0.6340

96-Hour Forecast

Model| MAE| RMSE
Seasonal Naive| 0.5693| 0.8231
XGBoost| 0.4707| 0.6322
XGBoost + Behaviour & Weather| 0.4685| 0.6313
LSTM| 0.4892| 0.6503
Chronos-Bolt-Small| 0.4565| 0.6571

Observations

- Chronos-Bolt-Small achieves the lowest recorded MAE for both forecasting horizons.
- XGBoost achieves the lowest recorded RMSE for the 24-hour forecast.
- XGBoost with Behaviour & Weather features achieves the lowest recorded RMSE for the 96-hour forecast.
- Adding behavioural and weather features produces a small improvement over the standard XGBoost results in the recorded experiment.

Evaluation note: These are recorded experimental results. The Chronos-Bolt-Small results come from a separate zero-shot evaluation workflow and should not be interpreted as a strictly controlled, same-split comparison with all baseline models.

---

Anomaly Detection Results

The Isolation Forest model analyzes the three monitored circuits independently.

The current recorded experiment uses:

- Algorithm: Isolation Forest
- Contamination: 0.02
- Random state: 42

The dashboard reports:

- Latest circuit consumption
- Number of detected unusual readings
- Anomaly percentage
- Total readings analyzed
- Timestamp of the most recent anomaly
- Consumption value at the most recent anomaly

Anomaly counts represent historical readings classified as unusual. They do not represent the number of faulty appliances.

---

Project Structure

The following is the main project organization. Actual generated files and additional scripts may vary.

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
│
├── baseline_results.csv
├── README.md
└── other project files

---

Installation and Setup

Prerequisites

- Python 3.12
- Node.js and npm
- Git

1. Clone the Repository

git clone <your-repository-url>
cd energy-consumption-prediction

2. Set Up the Backend

Create a Python virtual environment:

python -m venv .venv

Activate it on Windows PowerShell:

.venv\Scripts\Activate.ps1

Install the backend dependencies:

pip install fastapi uvicorn numpy pandas torch chronos-forecasting scikit-learn xgboost matplotlib

Make sure the required dataset and weather CSV files are available in their expected locations.

Start the backend:

python -m uvicorn backend.main:app --reload --port 8000

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

3. Set Up the Frontend

Open another terminal:

cd frontend

Install frontend dependencies:

npm install

Start the React development server:

npm run dev

Open the local frontend URL displayed in the terminal, usually:

http://localhost:5173

---

API Endpoints

Method| Endpoint| Description
GET| "/"| Welcome message and API status
GET| "/health"| Backend health check
GET| "/models"| Lists available forecasting models
GET| "/predict?horizon=24"| Generates a 24-hour forecast
GET| "/predict?horizon=96"| Generates a 96-hour forecast
GET| "/anomalies"| Performs circuit-wise anomaly detection

---

Electricity Bill Estimation

WattWise estimates electricity costs using predicted energy consumption and a user-defined electricity tariff.

The application calculates:

- Total predicted consumption
- Estimated electricity bill
- Projected monthly consumption
- Projected monthly electricity bill

The monthly projection is calculated by extrapolating the average consumption over the selected forecast horizon to a 30-day period.

Actual electricity consumption and electricity charges may vary.

---

Limitations

- Forecasting uses historical household electricity data rather than live smart-meter readings.
- The dataset represents one household and may not generalize to every household.
- Bengaluru weather data is representative historical weather, not verified weather from the original household.
- The enhanced XGBoost experiment uses historical weather features, not future weather forecasts.
- Anomaly detection identifies unusual circuit-level readings and cannot confirm individual appliance faults.
- The anomaly detection results are based on historical observations and do not represent real-time equipment monitoring.
- Forecasting evaluation results come from recorded experiments with their respective evaluation setups.

---

Future Enhancements

- Integration of live smart-meter data.
- Real-time electricity consumption monitoring.
- Appliance-level fault investigation using more detailed sensor data.
- Integration of future weather forecasts.
- Improved forecasting through model fine-tuning.
- Historical versus predicted consumption visualization.
- User authentication and personalized dashboards.
- More detailed energy-saving recommendations.

---

Conclusion

WattWise demonstrates how machine learning and time-series forecasting can be applied to household electricity consumption analysis.

By combining predictive analytics, model evaluation, behaviour and weather-based experiments, anomaly detection and electricity bill estimation in an interactive web application, WattWise provides a platform for understanding household energy consumption and identifying unusual usage patterns.