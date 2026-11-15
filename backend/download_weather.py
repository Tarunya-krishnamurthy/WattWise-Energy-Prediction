import json
import urllib.parse
import urllib.request

import pandas as pd

from .wattwise_baseline import load_hourly

# Representative weather location: Bengaluru
LATITUDE = 12.9716
LONGITUDE = 77.5946

def download_weather():
    electricity = load_hourly()

    start_date = electricity.index.min().strftime("%Y-%m-%d")
    end_date = electricity.index.max().strftime("%Y-%m-%d")

    params = {
        "latitude": LATITUDE,
        "longitude": LONGITUDE,
        "start_date": start_date,
        "end_date": end_date,
        "hourly": "temperature_2m,relative_humidity_2m",
        "timezone": "Asia/Kolkata",
        "models": "era5_land"
    }

    url = (
        "https://archive-api.open-meteo.com/v1/archive?"
        + urllib.parse.urlencode(params)
    )

    print("Downloading historical Bengaluru weather...")
    print(f"Period: {start_date} to {end_date}")

    with urllib.request.urlopen(url, timeout=120) as response:
        data = json.loads(response.read().decode("utf-8"))

    weather = pd.DataFrame({
        "temperature_2m": data["hourly"]["temperature_2m"],
        "relative_humidity_2m": data["hourly"]["relative_humidity_2m"]
    }, index=pd.to_datetime(data["hourly"]["time"]))

    weather.index.name = "datetime"

    output_path = "backend/weather_bengaluru.csv"
    weather.to_csv(output_path)

    print("\nWeather data downloaded successfully!")
    print(weather.head())
    print(f"\nTotal hourly records: {len(weather)}")
    print(f"Saved to: {output_path}")


if __name__ == "__main__":
    download_weather()