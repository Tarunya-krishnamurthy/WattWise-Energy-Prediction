import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [horizon, setHorizon] = useState("24");
  const [tariff, setTariff] = useState(8);
  const [models, setModels] = useState([]);
  const [backendStatus, setBackendStatus] = useState("Connecting...");
  const [forecastData, setForecastData] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [forecastError, setForecastError] = useState("");

  // Anomaly detection state
  const [anomalyResults, setAnomalyResults] = useState([]);
  const [anomalyLoading, setAnomalyLoading] = useState(false);
  const [anomalyError, setAnomalyError] = useState("");

  // Check backend connection and available models
  useEffect(() => {
    fetch("http://127.0.0.1:8000/models")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend connection failed");
        }
        return response.json();
      })
      .then((data) => {
        setModels(data.models || []);
        setBackendStatus("Connected");
      })
      .catch(() => {
        setBackendStatus("Backend unavailable");
      });
  }, []);

  // Fetch Chronos energy predictions
  useEffect(() => {
    let isMounted = true;

    const fetchForecast = async () => {
      setLoading(true);
      setForecastError("");
      setForecastData([]);
      setHistoricalData([]);

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/predict?horizon=${Number(horizon)}`
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.detail || "Prediction failed"
          );
        }

        const data = await response.json();

        if (!Array.isArray(data.predictions)) {
          throw new Error("Prediction data is missing");
        }

        if (isMounted) {
          setForecastData(data.predictions);
          setHistoricalData(data.historical || []);
        }
      } catch (error) {
        if (isMounted) {
          setForecastError(error.message);
          setForecastData([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchForecast();

    return () => {
      isMounted = false;
    };
  }, [horizon]);

  // Fetch anomaly detection results
  const fetchAnomalies = async () => {
    setAnomalyLoading(true);
    setAnomalyError("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/anomalies"
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail || "Anomaly detection failed"
        );
      }

      const data = await response.json();

      if (!Array.isArray(data.results)) {
        throw new Error("Anomaly results are missing");
      }

      setAnomalyResults(data.results);
    } catch (error) {
      setAnomalyError(error.message);
      setAnomalyResults([]);
    } finally {
      setAnomalyLoading(false);
    }
  };

  // Run anomaly detection when dashboard loads
  useEffect(() => {
    fetchAnomalies();
  }, []);

  // Prepare chart data
  const chartData =
    forecastData.length > 0
      ? Array.from({ length: 12 }, (_, index) => {
          const predictionIndex = Math.floor(
            (index * forecastData.length) / 12
          );

          return {
            value: Number(forecastData[predictionIndex]),
            hour: predictionIndex,
          };
        })
      : [];

  // Forecast calculations
  const averageForecast =
    forecastData.length > 0
      ? forecastData.reduce(
          (sum, value) => sum + Number(value),
          0
        ) / forecastData.length
      : 0;

  const totalUnits = forecastData.reduce(
    (sum, value) => sum + Number(value),
    0
  );

  const estimatedBill = totalUnits * tariff;

  const monthlyUnits =
    Number(horizon) > 0
      ? (totalUnits / Number(horizon)) * 24 * 30
      : 0;

  const monthlyBill = monthlyUnits * tariff;

  const maxConsumption =
    forecastData.length > 0
      ? Math.max(...forecastData.map(Number))
      : 0;

  const minConsumption =
    forecastData.length > 0
      ? Math.min(...forecastData.map(Number))
      : 0;

  // Model evaluation results
  const results24 = [
    {
      name: "Seasonal Naive",
      mae: "0.5375",
      rmse: "0.7924",
    },
    {
      name: "XGBoost",
      mae: "0.4512",
      rmse: "0.6115",
    },
    {
      name: "XGBoost + Behaviour & Weather",
      mae: "0.4500",
      rmse: "0.6116",
    },
    {
      name: "LSTM",
      mae: "0.4630",
      rmse: "0.6236",
    },
    {
      name: "Chronos-Bolt-Small",
      mae: "0.4358",
      rmse: "0.6340",
    },
  ];

  const results96 = [
    {
      name: "Seasonal Naive",
      mae: "0.5693",
      rmse: "0.8231",
    },
    {
      name: "XGBoost",
      mae: "0.4707",
      rmse: "0.6322",
    },
    {
      name: "XGBoost + Behaviour & Weather",
      mae: "0.4685",
      rmse: "0.6313",
    },
    {
      name: "LSTM",
      mae: "0.4892",
      rmse: "0.6503",
    },
    {
      name: "Chronos-Bolt-Small",
      mae: "0.4565",
      rmse: "0.6571",
    },
  ];

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⚡</div>
          <h2>WattWise</h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav>
          <a className="nav-item active" href="#dashboard">
            <span>▦</span> Dashboard
          </a>

          <a className="nav-item" href="#forecast">
            <span>⌁</span> Energy Forecast
          </a>

          <a className="nav-item" href="#models">
            <span>◈</span> Model Comparison
          </a>

          <a className="nav-item" href="#analytics">
            <span>▤</span> Analytics
          </a>

          <a className="nav-item" href="#anomalies">
            <span>⚠</span> Anomaly Detection
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>
          <div>
            <strong>System {backendStatus}</strong>
            <p>Prediction service active</p>
          </div>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>Energy Dashboard</h1>
          </div>

          <div className="profile">
            <div className="profile-avatar">W</div>
            <div>
              <strong>WattWise User</strong>
              <p>Energy Analyst</p>
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="welcome">
          <div>
            <p className="eyebrow">ENERGY INTELLIGENCE</p>
            <h2>Welcome to WattWise</h2>
            <p>
              Monitor household energy consumption and explore
              machine learning-powered forecasts.
            </p>
          </div>

          <div className="welcome-icon">⚡</div>
        </section>

        {/* Dashboard Metrics */}
        <section className="metrics-grid">
          <div className="metric-card">
            <p className="metric-title">Average Forecast</p>
            <h2>
              {averageForecast.toFixed(3)} <span>kW</span>
            </h2>
            <p className="metric-note">
              Predicted hourly average
            </p>
          </div>

          <div className="metric-card">
            <p className="metric-title">Forecast Horizon</p>
            <h2>
              {horizon} <span>Hours</span>
            </h2>
            <p className="metric-note">
              Selected prediction window
            </p>
          </div>

          <div className="metric-card">
            <p className="metric-title">Best Performing Model</p>
            <h2>Chronos-Bolt</h2>
            <p className="metric-note">
              Based on displayed zero-shot MAE
            </p>
          </div>

          <div className="metric-card">
            <p className="metric-title">Models Evaluated</p>
            <h2>
              5 <span>Models</span>
            </h2>
            <p className="metric-note">
              Seasonal Naive • XGBoost • Behaviour & Weather • LSTM •
              Chronos-Bolt
            </p>
          </div>
        </section>

        {/* Forecast and Model Comparison */}
        <section className="content-grid">
          {/* Energy Forecast */}
          <div className="panel forecast-panel" id="forecast">
            <div className="panel-header">
              <div>
                <h3>Energy Consumption Forecast</h3>
                <p>Chronos-Bolt predicted energy usage</p>
              </div>

              <select
                value={horizon}
                onChange={(e) => setHorizon(e.target.value)}
              >
                <option value="24">Next 24 Hours</option>
                <option value="96">Next 96 Hours</option>
              </select>
            </div>

            {loading && (
              <p className="metric-note">
                Generating forecast... Please wait.
              </p>
            )}

            {forecastError && (
              <p style={{ color: "red" }}>
                {forecastError}
              </p>
            )}

            {!loading &&
              !forecastError &&
              forecastData.length > 0 && (
                <div className="chart">
                  <div className="chart-grid">
                    <span>2.0</span>
                    <span>1.5</span>
                    <span>1.0</span>
                    <span>0.5</span>
                    <span>0</span>
                  </div>

                  <div className="bar-chart">
                    {chartData.map((item, index) => (
                      <div
                        className="bar-container"
                        key={index}
                      >
                        <div
                          className="bar"
                          style={{
                            height: `${Math.max(
                              0,
                              Math.min(
                                (item.value / 2) * 100,
                                100
                              )
                            )}%`,
                          }}
                          title={`${item.value.toFixed(3)} kW`}
                        ></div>

                        <span>{item.hour}h</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="chart-legend">
              <span className="legend-dot"></span>
              Predicted Consumption
            </div>
          </div>

          {/* Model Comparison */}
          <div className="panel model-panel" id="models">
            <div className="panel-header">
              <div>
                <h3>Model Performance</h3>
                <p>
                  Comparative evaluation of forecasting models
                </p>
              </div>
            </div>

            <div className="model-results">
              <h4>24-Hour Forecast</h4>

              <div className="model-table">
                <div className="model-table-header">
                  <span>Model</span>
                  <span>MAE</span>
                  <span>RMSE</span>
                </div>

                {results24.map((model) => (
                  <div
                    className="model-table-row"
                    key={model.name}
                  >
                    <strong>{model.name}</strong>
                    <span>{model.mae}</span>
                    <span>{model.rmse}</span>
                  </div>
                ))}
              </div>

              <h4>96-Hour Forecast</h4>

              <div className="model-table">
                <div className="model-table-header">
                  <span>Model</span>
                  <span>MAE</span>
                  <span>RMSE</span>
                </div>

                {results96.map((model) => (
                  <div
                    className="model-table-row"
                    key={model.name}
                  >
                    <strong>{model.name}</strong>
                    <span>{model.mae}</span>
                    <span>{model.rmse}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="model-info">
              Lower MAE and RMSE indicate better prediction accuracy.
              Chronos-Bolt-Small has the lowest displayed MAE for both
              horizons. The evaluation results come from recorded
              experiments and should be interpreted with their
              respective evaluation setups in mind.
            </div>
          </div>
        </section>

        {/* Energy Analytics */}
        <section className="panel bottom-panel" id="analytics">
          <div className="panel-header">
            <div>
              <h3>Energy Analytics</h3>
              <p>Insights based on Chronos-Bolt predictions</p>
            </div>
          </div>

          {forecastData.length > 0 ? (
            <>
              <div className="analytics-grid">
                <div className="analytics-card">
                  <p>Average Consumption</p>
                  <h2>{averageForecast.toFixed(3)} kW</h2>
                </div>

                <div className="analytics-card">
                  <p>Maximum Consumption</p>
                  <h2>{maxConsumption.toFixed(3)} kW</h2>
                </div>

                <div className="analytics-card">
                  <p>Minimum Consumption</p>
                  <h2>{minConsumption.toFixed(3)} kW</h2>
                </div>

                <div className="analytics-card">
                  <p>Forecast Duration</p>
                  <h2>{horizon} Hours</h2>
                </div>
              </div>

              <div className="analytics-details">
                {/* Consumption Insights */}
                <div className="analytics-insight">
                  <h4>Consumption Insights</h4>

                  <p>
                    Your predicted average electricity consumption is{" "}
                    <strong>
                      {averageForecast.toFixed(3)} kW
                    </strong>{" "}
                    over the next {horizon} hours.
                  </p>

                  <p>
                    The highest predicted consumption is{" "}
                    <strong>
                      {maxConsumption.toFixed(3)} kW
                    </strong>
                    , while the lowest is{" "}
                    <strong>
                      {minConsumption.toFixed(3)} kW
                    </strong>.
                  </p>
                </div>

                {/* Electricity Bill Calculator */}
                <div className="analytics-card bill-calculator">
                  <h3>Electricity Bill Calculator</h3>
                  <p>
                    Estimated bill based on predicted consumption
                  </p>

                  <label>
                    Electricity tariff (₹ per kWh)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={tariff}
                    onChange={(e) =>
                      setTariff(
                        Math.max(0, Number(e.target.value))
                      )
                    }
                  />

                  <p>
                    Total predicted consumption:{" "}
                    {totalUnits.toFixed(2)} kWh
                  </p>

                  <h2>
                    Estimated Bill: ₹{estimatedBill.toFixed(2)}
                  </h2>

                  <div className="monthly-estimate">
                    <p>
                      Projected Monthly Consumption (30 days)
                    </p>

                    <h3>
                      {monthlyUnits.toFixed(2)} kWh
                    </h3>

                    <p>
                      Projected Monthly Electricity Bill
                    </p>

                    <h2>
                      ₹{monthlyBill.toFixed(2)}
                    </h2>

                    <small>
                      Estimated using your selected forecast and
                      current tariff. Actual consumption and
                      electricity charges may vary.
                    </small>
                  </div>

                  <p>
                    Calculation: {totalUnits.toFixed(2)} units × ₹
                    {tariff}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p>
              {loading
                ? "Generating forecast..."
                : "Generate a forecast to view energy analytics."}
            </p>
          )}
        </section>

        {/* Energy Anomaly Detection */}
        <section className="panel bottom-panel" id="anomalies">
          <div className="panel-header">
            <div>
              <h3>Energy Anomaly Detection</h3>
              <p>
                Identify unusual electricity consumption patterns
                across monitored household circuits.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchAnomalies}
              disabled={anomalyLoading}
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                background: "#2563eb",
                color: "white",
                cursor: anomalyLoading
                  ? "not-allowed"
                  : "pointer",
                opacity: anomalyLoading ? 0.6 : 1,
              }}
            >
              {anomalyLoading
                ? "Analysing..."
                : "Run Analysis"}
            </button>
          </div>

          <p className="metric-note">
            Detection method: Isolation Forest
          </p>

          {anomalyLoading && (
            <p>
              Analysing household electricity readings...
            </p>
          )}

          {anomalyError && (
            <p style={{ color: "red" }}>
              Unable to load anomaly results: {anomalyError}
            </p>
          )}

          {!anomalyLoading &&
            !anomalyError &&
            anomalyResults.length > 0 && (
              <>
                <div className="analytics-grid">
                  {anomalyResults.map((item) => {
                    const isUnusual =
                      Number(item.anomaly_count) > 0;

                    const anomalyDate =
                      item.latest_anomaly_timestamp
                        ? new Date(
                            item.latest_anomaly_timestamp
                          ).toLocaleString("en-IN")
                        : "No anomaly recorded";

                    return (
                      <div
                        className="analytics-card"
                        key={item.circuit}
                        style={{
                          borderLeft: isUnusual
                            ? "4px solid #dc2626"
                            : "4px solid #16a34a",
                        }}
                      >
                        <p>{item.circuit}</p>

                        <h2
                          style={{
                            color: isUnusual
                              ? "#dc2626"
                              : "#16a34a",
                            fontSize: "18px",
                            }}
                        >
                          {isUnusual
                            ? "Anomalies Detected"
                            : "Normal"}
                        </h2>

                        <p>
                          Latest reading:{" "}
                          {Number(
                            item.latest_consumption
                          ).toFixed(3)}
                        </p>

                        <p>
                          Unusual readings: {item.anomaly_count}
                        </p>

                        <p>
                          Anomaly percentage:{" "}
                          {Number(
                            item.anomaly_percentage
                          ).toFixed(2)}%
                        </p>

                        <p>
                          Total readings: {item.total_readings}
                        </p>

                        <div
                          style={{
                            marginTop: "15px",
                            paddingTop: "12px",
                            borderTop: "1px solid #ddd",
                          }}
                        >
                          <strong>
                            Most Recent Anomaly
                          </strong>

                          <p style={{ marginTop: "8px" }}>
                            Date and time:
                          </p>

                          <p>{anomalyDate}</p>

                          <p>Consumption at anomaly:</p>

                          <h3>
                            {item.latest_anomaly_value !== null &&
                            item.latest_anomaly_value !== undefined
                              ? Number(
                                  item.latest_anomaly_value
                                ).toFixed(3)
                              : "N/A"}
                          </h3>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  className="analytics-insight"
                  style={{ marginTop: "20px" }}
                >
                  <h4>How to interpret these results</h4>

                  <p>
                    Isolation Forest identifies readings that differ
                    from learned historical consumption patterns.
                    An unusual reading indicates that the circuit
                    may need investigation. It does not confirm
                    that an appliance is faulty.
                  </p>

                  <p>
                    The most recent anomaly shows when an unusual
                    reading was detected and its recorded
                    consumption value.
                  </p>

                  <p>
                    Kitchen, Laundry and Water Heater / AC represent
                    monitored circuits in the dataset, not
                    individual appliances.
                  </p>
                </div>
              </>
            )}

          {!anomalyLoading &&
            !anomalyError &&
            anomalyResults.length === 0 && (
              <p>
                No anomaly results are currently available.
                Run the analysis to try again.
              </p>
            )}
        </section>

        {/* About WattWise */}
        <section className="panel bottom-panel">
          <div>
            <h3>About WattWise</h3>
            <p>
              WattWise uses machine learning and time-series
              forecasting to analyze household electricity usage,
              predict future consumption patterns and identify
              unusual energy usage.
            </p>
          </div>

          <div className="dataset-tag">
            UCI Household Electric Power Consumption Dataset
          </div>
        </section>

        {/* Footer */}
        <footer>
          WattWise Energy Prediction System · Machine Learning Project
        </footer>
      </main>
    </div>
  );
}

export default App;