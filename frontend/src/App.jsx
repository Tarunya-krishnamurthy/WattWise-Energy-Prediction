import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8001";

function App() {
  const [horizon, setHorizon] = useState("24");
  const [tariff, setTariff] = useState(5);
  const [backendStatus, setBackendStatus] = useState("Connecting...");
  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [forecastError, setForecastError] = useState("");

  const [anomalyResults, setAnomalyResults] = useState([]);
  const [anomalyLoading, setAnomalyLoading] = useState(false);
  const [anomalyError, setAnomalyError] = useState("");

  // Five evaluated forecasting models
  const models = [
    "Seasonal Naive",
    "XGBoost",
    "XGBoost + Behaviour & Weather",
    "LSTM",
    "Chronos-Bolt-Small",
  ];

  const results24 = [
    { name: "Seasonal Naive", mae: "0.5375", rmse: "0.7924" },
    { name: "XGBoost", mae: "0.4512", rmse: "0.6115" },
    {
      name: "XGBoost + Behaviour & Weather",
      mae: "0.4500",
      rmse: "0.6116",
    },
    { name: "LSTM", mae: "0.4630", rmse: "0.6236" },
    {
      name: "Chronos-Bolt-Small",
      mae: "0.4358",
      rmse: "0.6340",
    },
  ];

  const results96 = [
    { name: "Seasonal Naive", mae: "0.5693", rmse: "0.8231" },
    { name: "XGBoost", mae: "0.4707", rmse: "0.6322" },
    {
      name: "XGBoost + Behaviour & Weather",
      mae: "0.4685",
      rmse: "0.6313",
    },
    { name: "LSTM", mae: "0.4892", rmse: "0.6503" },
    {
      name: "Chronos-Bolt-Small",
      mae: "0.4565",
      rmse: "0.6571",
    },
  ];

  // Check backend connection
  useEffect(() => {
    fetch(`${API_URL}/models`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend connection failed");
        }
        return response.json();
      })
      .then(() => {
        setBackendStatus("Connected");
      })
      .catch(() => {
        setBackendStatus("Backend unavailable");
      });
  }, []);

  // Fetch Chronos forecast
  useEffect(() => {
    let isMounted = true;

    const fetchForecast = async () => {
      setLoading(true);
      setForecastError("");
      setForecastData([]);

      try {
        const response = await fetch(
          `${API_URL}/predict?horizon=${Number(horizon)}`
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "Prediction failed");
        }

        const data = await response.json();

        if (!Array.isArray(data.predictions)) {
          throw new Error("Prediction data is missing");
        }

        if (isMounted) {
          setForecastData(data.predictions);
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
      const response = await fetch(`${API_URL}/anomalies`);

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

  // Prepare forecast chart data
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
            <span>⚠</span> Faulty Appliance Detection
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

        {/* Welcome */}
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
            <p className="metric-note">Predicted hourly average</p>
          </div>

          <div className="metric-card">
            <p className="metric-title">Forecast Horizon</p>
            <h2>
              {horizon} <span>Hours</span>
            </h2>
            <p className="metric-note">Selected prediction window</p>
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
              {models.length} <span>Models</span>
            </h2>
            <p className="metric-note">
              Five models compared using recorded evaluation results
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
              <p style={{ color: "red" }}>{forecastError}</p>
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
                      <div className="bar-container" key={index}>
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
                <p>Comparative evaluation of five forecasting models</p>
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
                  <div className="model-table-row" key={model.name}>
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
                  <div className="model-table-row" key={model.name}>
                    <strong>{model.name}</strong>
                    <span>{model.mae}</span>
                    <span>{model.rmse}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="model-info">
              Lower MAE and RMSE indicate better prediction
              performance. Chronos-Bolt-Small has the lowest
              displayed MAE for both horizons. These results come
              from recorded experiments and should be interpreted
              with their respective evaluation setups in mind.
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
                <div className="analytics-insight">
                  <h4>Consumption Insights</h4>

                  <p>
                    Your predicted average electricity consumption
                    is <strong>{averageForecast.toFixed(3)} kW</strong>{" "}
                    over the next {horizon} hours.
                  </p>

                  <p>
                    The highest predicted consumption is{" "}
                    <strong>{maxConsumption.toFixed(3)} kW</strong>,
                    while the lowest is{" "}
                    <strong>{minConsumption.toFixed(3)} kW</strong>.
                  </p>
                </div>

                {/* Electricity Bill Calculator */}
                <div className="analytics-card bill-calculator">
                  <h3>Electricity Bill Calculator</h3>
                  <p>Estimated bill based on predicted consumption</p>

                  <label>Electricity tariff (₹ per kWh)</label>

                  <input
                    type="number"
                    min="0"
                    value={tariff}
                    onChange={(e) =>
                      setTariff(Math.max(0, Number(e.target.value)))
                    }
                  />

                  <p>
                    Total predicted consumption:{" "}
                    {totalUnits.toFixed(2)} kWh
                  </p>

                  <h2>Estimated Bill: ₹{estimatedBill.toFixed(2)}</h2>

                  <div className="monthly-estimate">
                    <p>Projected Monthly Consumption (30 days)</p>
                    <h3>{monthlyUnits.toFixed(2)} kWh</h3>

                    <p>Projected Monthly Electricity Bill</p>
                    <h2>₹{monthlyBill.toFixed(2)}</h2>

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

        {/* Faulty Appliance Detection */}
        <section className="panel bottom-panel" id="anomalies">
          <div className="panel-header">
            <div>
              <h3>Faulty Appliance Detection</h3>
              <p>
                Identify unusual electricity consumption and
                possible appliances that may need inspection.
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
                cursor: anomalyLoading ? "not-allowed" : "pointer",
                opacity: anomalyLoading ? 0.6 : 1,
              }}
            >
              {anomalyLoading ? "Analysing..." : "Run Analysis"}
            </button>
          </div>

          <p className="metric-note">
            Detection method: Isolation Forest
          </p>

          {anomalyLoading && (
            <p>Analysing household electricity readings...</p>
          )}

          {anomalyError && (
            <p style={{ color: "red" }}>
              Unable to load results: {anomalyError}
            </p>
          )}

          {!anomalyLoading &&
            !anomalyError &&
            anomalyResults.length > 0 && (
              <>
                <div className="analytics-grid">
                  {anomalyResults.map((item) => {
                    const isUnusual =
                      item.status === "Unusual consumption detected";

                    return (
                      <div
                        className="analytics-card"
                        key={item.category}
                        style={{
                          borderLeft: isUnusual
                            ? "4px solid #dc2626"
                            : "4px solid #16a34a",
                          minWidth: 0,
                        }}
                      >
                        <p>Monitored Category</p>
                        <h2>{item.category}</h2>

                        <h3
                          style={{
                            color: isUnusual ? "#dc2626" : "#16a34a",
                            fontSize: "17px",
                          }}
                        >
                          {isUnusual
                            ? "Unusual Consumption Detected"
                            : "Normal"}
                        </h3>

                        <p>
                          Latest consumption:{" "}
                          {Number(item.latest_consumption).toFixed(3)}
                        </p>

                        <p>
                          Historical unusual readings:{" "}
                          {item.anomaly_count}
                        </p>

                        <p>
                          Anomaly percentage:{" "}
                          {Number(item.anomaly_percentage).toFixed(2)}%
                        </p>

                        <p>Total readings: {item.total_readings}</p>

                        <div style={{ marginTop: "15px" }}>
                          <strong>Possible Appliances to Inspect</strong>

                          {item.suspected_appliances?.length > 0 ? (
                            <ul>
                              {item.suspected_appliances.map(
                                (appliance) => (
                                  <li key={appliance}>{appliance}</li>
                                )
                              )}
                            </ul>
                          ) : (
                            <p>
                              No appliances flagged by the latest reading.
                            </p>
                          )}

                          <strong>Suggested Action</strong>
                          <p>{item.suggested_action}</p>
                        </div>

                        <hr />

                        {/* Latest 10 readings */}
                        <h4>Recent Consumption Readings</h4>

                        <p className="metric-note">
                          Latest 10 readings classified by Isolation Forest
                        </p>

                        {item.recent_readings?.length > 0 ? (
                          <div style={{ overflowX: "auto" }}>
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                fontSize: "13px",
                              }}
                            >
                              <thead>
                                <tr>
                                  <th>Date & Time</th>
                                  <th>Consumption</th>
                                  <th>Status</th>
                                </tr>
                              </thead>

                              <tbody>
                                {item.recent_readings.map(
                                  (reading, index) => {
                                    const unusual =
                                      reading.status === "Unusual";

                                    return (
                                      <tr
                                        key={`${reading.timestamp}-${index}`}
                                      >
                                        <td>
                                          {new Date(
                                            reading.timestamp
                                          ).toLocaleString("en-IN")}
                                        </td>

                                        <td>
                                          {Number(
                                            reading.consumption
                                          ).toFixed(3)}
                                        </td>

                                        <td>
                                          <span
                                            style={{
                                              color: unusual
                                                ? "#b91c1c"
                                                : "#15803d",
                                              background: unusual
                                                ? "#fee2e2"
                                                : "#dcfce7",
                                              padding: "4px 8px",
                                              borderRadius: "12px",
                                              fontWeight: "600",
                                            }}
                                          >
                                            {reading.status}
                                          </span>
                                        </td>
                                      </tr>
                                    );
                                  }
                                )}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p>No recent readings available.</p>
                        )}

                        <hr />

                        {/* Latest 5 actual historical anomalies */}
                        <h4 style={{ color: "#b91c1c" }}>
                          Recently Detected Unusual Readings
                        </h4>

                        <p className="metric-note">
                          Latest 5 actual anomalies detected by Isolation Forest
                        </p>

                        {item.recent_anomalies?.length > 0 ? (
                          <div style={{ overflowX: "auto" }}>
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                fontSize: "13px",
                              }}
                            >
                              <thead>
                                <tr>
                                  <th>Date & Time</th>
                                  <th>Consumption</th>
                                  <th>Status</th>
                                </tr>
                              </thead>

                              <tbody>
                                {item.recent_anomalies.map(
                                  (reading, index) => (
                                    <tr
                                      key={`${reading.timestamp}-${index}`}
                                    >
                                      <td>
                                        {new Date(
                                          reading.timestamp
                                        ).toLocaleString("en-IN")}
                                      </td>

                                      <td>
                                        {Number(
                                          reading.consumption
                                        ).toFixed(3)}
                                      </td>

                                      <td>
                                        <span
                                          style={{
                                            color: "#b91c1c",
                                            background: "#fee2e2",
                                            padding: "4px 8px",
                                            borderRadius: "12px",
                                            fontWeight: "600",
                                          }}
                                        >
                                          Unusual
                                        </span>
                                      </td>
                                    </tr>
                                  )
                                )}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p>No unusual readings detected.</p>
                        )}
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
                    Isolation Forest identifies unusual consumption
                    patterns in historical household electricity
                    readings. The first table displays the latest
                    10 readings, while the second displays the
                    latest five detected historical anomalies.
                  </p>

                  <p>
                    These are suspected appliances, not confirmed
                    faulty devices. The dataset provides
                    category-level readings, not individual
                    appliance measurements.
                  </p>
                </div>
              </>
            )}

          {!anomalyLoading &&
            !anomalyError &&
            anomalyResults.length === 0 && (
              <p>No anomaly results are currently available.</p>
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

        <footer>
          WattWise Energy Prediction System · Machine Learning Project
        </footer>
      </main>
    </div>
  );
}

export default App;