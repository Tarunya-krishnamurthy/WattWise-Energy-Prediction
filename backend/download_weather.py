import json
import urllib.parse
import urllib.request
from pathlib import Path

import pandas as pd

from .wattwise_baseline import load_hourly


# Sceaux, France - representative location for the dataset
LATITUDE = 48.7786
LONGITUDE = 2.2906

TIMEZONE = "Europe/Paris"


def download_weather():

    # Load electricity data to get the exact date range
    electricity = load_hourly()

    start_date = electricity.index.min().strftime("%Y-%m-%d")
    end_date = electricity.index.max().strftime("%Y-%m-%d")

    params = {
        "latitude": LATITUDE,
        "longitude": LONGITUDE,
        "start_date": start_date,
        "end_date": end_date,
        "hourly": "temperature_2m,relative_humidity_2m",
        "timezone": TIMEZONE,
        "models": "era5_land"
    }

    url = (
        "https://archive-api.open-meteo.com/v1/archive?"
        + urllib.parse.urlencode(params)
    )

    print("Downloading historical Sceaux, France weather...")
    print(f"Period: {start_date} to {end_date}")
    print(f"Timezone: {TIMEZONE}")

    with urllib.request.urlopen(url, timeout=120) as response:
        data = json.loads(response.read().decode("utf-8"))

    # Create weather DataFrame using local Paris timestamps.
    # Keep timestamps timezone-naive to match electricity data.
    weather = pd.DataFrame({
        "temperature_2m": data["hourly"]["temperature_2m"],
        "relative_humidity_2m": data["hourly"]["relative_humidity_2m"]
    }, index=pd.to_datetime(data["hourly"]["time"]))

    weather.index.name = "datetime"

    # Save beside this Python file
    output_path = (
        Path(__file__).resolve().parent / "weather_sceaux.csv"
    )

    weather.to_csv(output_path)

    print("\nWeather data downloaded successfully!")
    print(weather.head())

    print(f"\nTotal hourly records: {len(weather)}")
    print(f"Saved to: {output_path}")

    # Check timestamp compatibility
    print("\nElectricity date range:")
    print(electricity.index.min(), "to", electricity.index.max())

    print("\nWeather date range:")
    print(weather.index.min(), "to", weather.index.max())

    print(
        "\nMatching timestamps:",
        len(electricity.index.intersection(weather.index))
    )


if __name__ == "__main__":
    download_weather()