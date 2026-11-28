WattWise – Household Electricity Consumption Forecasting and Anomaly Detection

WattWise is a machine learning-based household electricity monitoring and forecasting application. It analyses historical electricity consumption data to predict future energy demand, identify unusual consumption patterns and estimate electricity costs.

The project combines time-series forecasting, machine learning, anomaly detection and a web-based dashboard to help users understand household electricity usage.

Key Features

- Electricity Consumption Forecasting: Generates 24-hour and 96-hour electricity consumption forecasts.
- Multiple Forecasting Models: Evaluates Seasonal Naive, XGBoost, XGBoost with Behaviour and Weather Features, LSTM and Chronos-Bolt-Small.
- Zero-Shot Forecasting: Uses the pretrained Chronos-Bolt-Small model.
- Anomaly Detection: Uses Isolation Forest to identify unusual readings across three household sub-metering categories.
- Interactive Dashboard: Displays forecasts, model comparisons, consumption analytics and anomaly information.
- Weather-Based Features: Incorporates historical temperature and relative humidity into the enhanced XGBoost experiment.
- Electricity Bill Estimation: Estimates electricity costs using predicted consumption and a user-defined tariff.

---

1. Technologies Used

Frontend

- React.js
- Vite
- JavaScript
- CSS

Backend

- Python
- FastAPI
- Uvicorn

Machine Learning and Data Processing

- Pandas
- NumPy
- Scikit-learn
- XGBoost
- PyTorch
- Chronos-Bolt-Small
- Isolation Forest

Weather Data

- Open-Meteo Historical Weather API

Development Tools

- Visual Studio Code
- Git and GitHub
- PowerShell
- npm

---

2. Dataset

WattWise uses the Individual Household Electric Power Consumption Dataset from the UCI Machine Learning Repository.

Dataset link: https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption

Dataset Description

- Source: UCI Machine Learning Repository
- Location: A household in France
- Period: December 2006 to November 2010
- Sampling frequency: Approximately one measurement per minute
- Format: Semicolon-separated text file
- Data type: Historical household electricity consumption

Important Attributes

Attribute| Description
Date| Date of measurement
Time| Time of measurement
Global_active_power| Household active power consumption
Global_reactive_power| Reactive power consumption
Voltage| Average voltage
Global_intensity| Average current intensity
Sub_metering_1| Kitchen-related consumption
Sub_metering_2| Laundry-related consumption
Sub_metering_3| Water heater and air-conditioning-related consumption

Forecasting target: "Global_active_power"

Data Preprocessing

The dataset is processed using Pandas and NumPy.

The preprocessing steps include:

1. Loading the original dataset.
2. Handling missing values represented by "?".
3. Converting relevant columns into numerical values.
4. Combining Date and Time into a datetime index.
5. Organising observations chronologically.
6. Resampling electricity consumption to hourly frequency.
7. Preparing forecasting inputs and target values.

---

3. Historical Weather Integration

Historical weather information is incorporated into the enhanced XGBoost forecasting experiment.

Weather data is obtained from the Open-Meteo Historical Weather API.

The weather information includes:

- Temperature
- Relative humidity

Weather location: Sceaux, France

The original electricity dataset represents a household in France. Therefore, Sceaux, France is used as a representative location for the historical weather feature extension.

Weather observations are merged with the electricity consumption data using matching hourly timestamps.

The weather information is used as historical explanatory features. It is not a live weather feed or a future weather forecast.

---

4. Electricity Consumption Forecasting

WattWise evaluates five forecasting approaches.

4.1 Seasonal Naive

A baseline forecasting method that uses previously observed seasonal consumption patterns to predict future electricity usage.

It provides a reference point for evaluating more advanced forecasting approaches.

4.2 XGBoost

XGBoost is a gradient-boosting algorithm based on decision trees.

It uses historical electricity consumption information and engineered features to predict future consumption.

4.3 XGBoost with Behaviour and Weather Features

This is an enhanced XGBoost approach that incorporates additional historical information.

The features include:

- Hour of the day
- Day of the week
- Weekend indicator
- Historical sub-metering information
- Historical temperature
- Historical relative humidity

The purpose is to evaluate whether behavioural and weather-related features improve forecasting performance.

4.4 LSTM

Long Short-Term Memory (LSTM) is a recurrent neural network architecture designed to learn dependencies in sequential data.

It is used to analyse historical electricity consumption patterns and forecast future demand.

4.5 Chronos-Bolt-Small

WattWise uses the pretrained "amazon/chronos-bolt-small" time-series forecasting model.

Chronos is evaluated in a zero-shot setting, without project-specific fine-tuning.

The implementation uses historical electricity consumption as input and generates predictions for the selected forecasting horizon.

The Chronos workflow uses the latest 168 hours of historical consumption as its input context.

---

5. Forecasting Horizons and Evaluation Metrics

The forecasting approaches are evaluated for two prediction horizons:

- 24 hours
- 96 hours

The evaluation metrics are:

Mean Absolute Error (MAE): Measures the average absolute difference between actual and predicted values. Lower values indicate better average prediction accuracy.

Root Mean Squared Error (RMSE): Measures the square root of the average squared prediction error. It gives greater weight to larger errors. Lower values indicate better performance under this metric.

---

6. Experimental Results

The following results were recorded during the project's forecasting experiments.

24-Hour Forecasting Results

Model| MAE| RMSE
Seasonal Naive| 0.5375| 0.7924
XGBoost| 0.4511| 0.6114
XGBoost + Behaviour + Weather| 0.4501| 0.6106
LSTM| 0.4630| 0.6236
Chronos-Bolt-Small (Zero-Shot)| 0.4358| 0.6340

96-Hour Forecasting Results

Model| MAE| RMSE
Seasonal Naive| 0.5693| 0.8231
XGBoost| 0.4707| 0.6322
XGBoost + Behaviour + Weather| 0.4675| 0.6286
LSTM| 0.4892| 0.6503
Chronos-Bolt-Small (Zero-Shot)| 0.4565| 0.6571

Results Discussion

The experimental results show that:

- Chronos-Bolt-Small achieved the lowest MAE for both forecasting horizons.
- XGBoost with Behaviour and Weather Features achieved the lowest RMSE for both horizons.
- The enhanced XGBoost model showed a small improvement over basic XGBoost.
- The advanced forecasting approaches performed better than the Seasonal Naive baseline in these experiments.

The model rankings differ depending on the evaluation metric. Therefore, performance should be interpreted using both MAE and RMSE rather than relying on only one metric.

Evaluation note: The four baseline models use the electricity and weather feature workflow, whereas Chronos uses a separate zero-shot electricity-only workflow. Their evaluation periods and experimental setups have not been verified as identical. The results are therefore reported as experimental comparisons and should not be interpreted as a strictly controlled five-model benchmark.

---

7. Anomaly Detection

WattWise uses the Isolation Forest algorithm from Scikit-learn to identify unusual electricity consumption readings.

Isolation Forest is an unsupervised machine learning algorithm that identifies observations that differ from the general distribution of the data.

Monitored Categories

Anomaly detection is performed independently for three sub-metering categories.

Category| Dataset Attribute
Kitchen| "Sub_metering_1"
Laundry| "Sub_metering_2"
Water Heater / AC| "Sub_metering_3"

Configuration

IsolationForest(
    contamination=0.02,
    random_state=42
)

The contamination parameter is configured to 0.02, representing an expected anomaly proportion of approximately 2% for the model's training data.

Dashboard Information

The anomaly detection section displays:

- Total readings
- Number of detected anomalies
- Percentage of anomalous readings
- Latest reading and its status
- Recent historical readings
- Most recent detected anomalies

Important: The sub-metering attributes represent broad consumption categories, not individual appliance measurements. An anomaly indicates unusual consumption behaviour. It does not confirm an appliance failure, identify a faulty appliance or establish electricity theft.

---

8. Electricity Bill Estimation

The dashboard includes an electricity bill estimation feature.

Users can enter an electricity tariff per kWh.

The estimated cost is calculated using:

"Estimated Bill = Predicted Energy Consumption × Electricity Tariff"

The dashboard also provides a projected monthly electricity cost based on the displayed forecast consumption.

The estimate does not automatically account for all electricity-board charges, taxes, fixed charges, tariff slabs or subsidies. It should not be treated as an actual electricity bill.

---

9. System Architecture

WattWise follows a frontend-backend architecture consisting of three main layers.

Data Layer

- UCI Individual Household Electric Power Consumption Dataset
- Historical electricity consumption records
- Open-Meteo historical weather information

Machine Learning and Backend Layer

- Data preprocessing using Pandas and NumPy
- Forecasting using Seasonal Naive, XGBoost, enhanced XGBoost, LSTM and Chronos-Bolt-Small
- Anomaly detection using Isolation Forest
- REST API development using FastAPI
- Backend execution using Uvicorn

Presentation Layer

- React frontend
- Vite development environment
- JavaScript API integration
- Interactive dashboard and charts
- Forecast visualisation
- Anomaly information
- Electricity bill estimation

Forecasting Workflow

1. Historical electricity consumption data is loaded.
2. The data is cleaned and converted into hourly observations.
3. Forecasting models process historical consumption information.
4. Predictions are generated for the selected forecasting horizon.
5. FastAPI exposes the prediction results through REST endpoints.
6. The React frontend retrieves the results.
7. The dashboard displays forecasts and related analytics.

Anomaly Detection Workflow

1. Historical electricity consumption data is loaded.
2. The three sub-metering attributes are extracted.
3. Isolation Forest is applied independently to each category.
4. Readings are classified as normal or anomalous.
5. Anomaly counts and recent anomaly information are calculated.
6. FastAPI returns the results to the frontend.
7. The dashboard displays the category-wise anomaly information.

---

10. API Endpoints

The FastAPI backend provides the following endpoints:

Method| Endpoint| Description
GET| "/"| API welcome/status response
GET| "/health"| Backend health check
GET| "/models"| Returns model names exposed by the API
GET| "/predict?horizon=24"| Retrieves 24-hour forecasts
GET| "/predict?horizon=96"| Retrieves 96-hour forecasts
GET| "/anomalies"| Retrieves anomaly detection results

Interactive API documentation:

"http://127.0.0.1:8001/docs"

The offline five-model comparison is an experimental evaluation. It should not be confused with the models exposed by the live prediction API.

---

11. Project Structure

energy-consumption-prediction/
│
├── backend/
│   ├── main.py
│   ├── wattwise_baseline.py
│   ├── download_weather.py
│   ├── chronos_zero_shot.py
│   ├── chronos_finetune.py
│   ├── household_power_consumption.txt
│   ├── weather_sceaux.csv
│   ├── baseline_results.csv
│   └── chronos_zero_shot_results.csv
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
├── .venv/
└── README.md

The structure above represents the main project files. Additional configuration, dependency and supporting files may also be present.

---

12. Installation and Setup

Prerequisites

- Python 3.12
- Node.js and npm
- Git
- Visual Studio Code (recommended)

Step 1: Clone the Repository

git clone https://github.com/Tarunya-krishnamurthy/WattWise-Energy-Prediction.git

Navigate into the project directory:

cd WattWise-Energy-Prediction

Step 2: Set Up the Python Environment

Create a virtual environment:

python -m venv .venv

Activate it in Windows PowerShell:

.\.venv\Scripts\Activate.ps1

Install the required packages:

python -m pip install fastapi uvicorn pandas numpy scikit-learn xgboost torch chronos-forecasting

Step 3: Start the Backend

From the project root, run:

python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8001

The backend will be available at:

"http://127.0.0.1:8001"

Interactive API documentation:

"http://127.0.0.1:8001/docs"

Step 4: Start the Frontend

Open a second terminal.

Navigate to the frontend directory:

cd frontend

Install frontend dependencies:

npm install

Start the development server:

npm run dev

The frontend is normally available at:

"http://localhost:5173"

Keep both backend and frontend terminals running while using the application.

---

13. Limitations

- The application uses historical household electricity consumption data rather than live smart-meter readings.
- The dataset represents a single household.
- The weather feature extension uses representative Sceaux, France weather information.
- Historical weather features are not future weather forecasts.
- Chronos and baseline experiments use separate workflows, and identical evaluation splits have not been verified.
- Anomaly detection operates on broad sub-metering categories rather than individual appliances.
- Detected anomalies do not confirm equipment failure.
- Electricity bill calculations are estimates.
- The application is not currently a real-time IoT monitoring solution.

---

14. Future Enhancements

Potential future improvements include:

- Integration with live smart meters and IoT devices.
- Real-time electricity consumption monitoring.
- Appliance-level energy monitoring.
- More advanced anomaly detection techniques.
- Integration of future weather forecasts.
- Further evaluation of forecasting models using identical test periods.
- Model explainability and feature importance analysis.
- Cloud deployment and production monitoring.
- Personalised energy management recommendations.

These are proposed enhancements and are not claimed as implemented features.

---

15. Project Objective

The main objective of WattWise is to combine machine learning-based electricity forecasting, anomaly detection and energy cost estimation into one integrated application.

By analysing historical electricity consumption and presenting predicted energy demand alongside unusual consumption patterns, WattWise demonstrates how machine learning and web technologies can support better household energy awareness and management.

---

Author

Developed as an academic project.

Repository: https://github.com/Tarunya-krishnamurthy/WattWise-Energy-Prediction