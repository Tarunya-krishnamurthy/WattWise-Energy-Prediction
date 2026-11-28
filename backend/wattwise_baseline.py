import os
import urllib.request
import zipfile

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from sklearn.multioutput import MultiOutputRegressor


URL = ("https://archive.ics.uci.edu/static/public/235/"
       "individual+household+electric+power+consumption.zip")
TXT = "household_power_consumption.txt"
TARGET = "Global_active_power"
INPUT_LEN = 168
HORIZONS = [24, 96]
SEED = 42
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

np.random.seed(SEED)
torch.manual_seed(SEED)


# ---------- 1. Data ----------
def load_hourly():
    if not os.path.exists(TXT):
        print("Downloading dataset...")
        urllib.request.urlretrieve(URL, "data.zip")
        with zipfile.ZipFile("data.zip") as z:
            z.extractall(".")
    df = pd.read_csv(TXT, sep=";", na_values="?", low_memory=False)
    df.index = pd.to_datetime(df["Date"] + " " + df["Time"], dayfirst=True)
    df = df.drop(columns=["Date", "Time"]).astype(float)
    hourly = df.resample("h").mean()
    hourly = hourly.interpolate(limit=6, limit_area="inside").dropna()
    return hourly
def load_hourly_with_weather():
    electricity = load_hourly()

    weather = pd.read_csv(
        "weather_sceaux.csv",
        parse_dates=["datetime"],
        index_col="datetime"
    )

    weather.index = pd.to_datetime(weather.index)

    combined = electricity.join(weather, how="inner")

    combined = combined.dropna()

    print("Merged dataset shape:", combined.shape)
    print("Merged date range:", combined.index.min(), "to", combined.index.max())

    return combined

def split_bounds(n):
    return int(n * 0.7), int(n * 0.8), n


def make_windows(arr, lo, hi, horizon):
    X, y, hours = [], [], []
    for t in range(max(lo, INPUT_LEN), hi - horizon + 1):
        X.append(arr[t - INPUT_LEN:t])
        y.append(arr[t:t + horizon])
        hours.append(t)
    return np.array(X), np.array(y), np.array(hours)


# ---------- 2. Metrics ----------
def metrics(y_true, y_pred):
    err = y_true - y_pred
    return {"MAE": np.mean(np.abs(err)), "RMSE": np.sqrt(np.mean(err ** 2))}


# ---------- 3. Models ----------
def seasonal_naive(X, horizon):
    last_day = X[:, -24:]
    reps = int(np.ceil(horizon / 24))
    return np.tile(last_day, (1, reps))[:, :horizon]


def xgb_features(X, hour_idx, index):
    hod = index[hour_idx].hour.values[:, None]
    dow = index[hour_idx].dayofweek.values[:, None]
    return np.hstack([X, hod, dow])
def xgb_behaviour_features(X, hour_idx, index, df):
    hod = index[hour_idx].hour.values[:, None]
    dow = index[hour_idx].dayofweek.values[:, None]

    is_weekend = (dow >= 5).astype(int)

    submeter_cols = [
        "Sub_metering_1",
        "Sub_metering_2",
        "Sub_metering_3"
    ]

    behaviour = []

    for t in hour_idx:
        past_usage = df[submeter_cols].iloc[t - INPUT_LEN:t].values
        behaviour.append(past_usage.mean(axis=0))

    behaviour = np.array(behaviour)

    temperature = df["temperature_2m"].iloc[hour_idx].to_numpy().reshape(-1, 1)
    humidity = df["relative_humidity_2m"].iloc[hour_idx].to_numpy().reshape(-1, 1)

    return np.hstack([
      X,
      hod,
      dow,
      is_weekend,
      behaviour,
      temperature,
      humidity
   ])

def run_xgb(Xtr, ytr, Xte, horizon):
    from xgboost import XGBRegressor
    model = MultiOutputRegressor(
        XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1,
                     tree_method="hist", n_jobs=-1, random_state=SEED),
        n_jobs=1,
    )
    model.fit(Xtr, ytr)
    return model.predict(Xte)


class LSTMForecaster(nn.Module):
    def __init__(self, horizon, hidden=64, layers=2):
        super().__init__()
        self.lstm = nn.LSTM(1, hidden, layers, batch_first=True, dropout=0.1)
        self.head = nn.Linear(hidden, horizon)

    def forward(self, x):
        out, _ = self.lstm(x.unsqueeze(-1))
        return self.head(out[:, -1])


def run_lstm(Xtr, ytr, Xva, yva, Xte, horizon, epochs=20, bs=256):
    model = LSTMForecaster(horizon).to(DEVICE)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    loss_fn = nn.MSELoss()
    t = lambda a: torch.tensor(a, dtype=torch.float32, device=DEVICE)
    Xtr_t, ytr_t, Xva_t, yva_t, Xte_t = map(t, (Xtr, ytr, Xva, yva, Xte))

    best, best_state, patience = float("inf"), None, 0
    for ep in range(epochs):
        model.train()
        perm = torch.randperm(len(Xtr_t), device=DEVICE)
        for i in range(0, len(perm), bs):
            idx = perm[i:i + bs]
            opt.zero_grad()
            loss = loss_fn(model(Xtr_t[idx]), ytr_t[idx])
            loss.backward()
            opt.step()
        model.eval()
        with torch.no_grad():
            val = loss_fn(model(Xva_t), yva_t).item()
        print(f"  LSTM epoch {ep + 1:02d}  val_mse={val:.4f}")
        if val < best:
            best, patience = val, 0
            best_state = {k: v.clone() for k, v in model.state_dict().items()}
        else:
            patience += 1
            if patience >= 4:
                break
    model.load_state_dict(best_state)
    model.eval()
    with torch.no_grad():
        return model(Xte_t).cpu().numpy()


# ---------- 4. Main ----------
def main():
    df = load_hourly_with_weather()
    print("Baseline dataset rows:", len(df))
    print("Baseline date range:", df.index.min(), "to", df.index.max())
    print(f"Hourly rows: {len(df)}  ({df.index[0]} -> {df.index[-1]})")
    series = df[TARGET].values
    n_tr, n_va, n_te = split_bounds(len(series))

    mu, sd = series[:n_tr].mean(), series[:n_tr].std()
    scaled = (series - mu) / sd
    inv = lambda a: a * sd + mu

    rows = []
    for H in HORIZONS:
        print(f"\n=== Horizon {H}h ===")
        Xtr, ytr, htr = make_windows(scaled, 0, n_tr, H)
        Xva, yva, hva = make_windows(scaled, n_tr, n_va, H)
        Xte, yte, hte = make_windows(scaled, n_va, n_te, H)
        y_true = inv(yte)

        pred = inv(seasonal_naive(Xte, H))
        rows.append({"horizon": H, "model": "SeasonalNaive", **metrics(y_true, pred)})

        step = 3
        Ftr = xgb_features(Xtr, htr, df.index)[::step]
        Fte = xgb_features(Xte, hte, df.index)
        pred = inv(run_xgb(Ftr, ytr[::step], Fte, H))
        rows.append({"horizon": H, "model": "XGBoost", **metrics(y_true, pred)})
        # XGBoost with behavioural features
        Ftr_behaviour = xgb_behaviour_features(
           Xtr, htr, df.index, df
        )[::step]

        Fte_behaviour = xgb_behaviour_features(
           Xte, hte, df.index, df
        )

        pred_behaviour = inv(
          run_xgb(Ftr_behaviour, ytr[::step], Fte_behaviour, H)
        )

        rows.append({
          "horizon": H,
          "model": "XGBoost+Behaviour+Weather",
          **metrics(y_true, pred_behaviour)
        })
        pred = inv(run_lstm(Xtr, ytr, Xva, yva, Xte, H))
        rows.append({"horizon": H, "model": "LSTM", **metrics(y_true, pred)})

    res = pd.DataFrame(rows).round(4)
    print("\n", res.to_string(index=False))
    res.to_csv("baseline_results.csv", index=False)


if __name__ == "__main__":
    main()