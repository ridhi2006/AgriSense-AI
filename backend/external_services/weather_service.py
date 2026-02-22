from typing import Dict
import requests

from ..config import WEATHER_API_KEY, OPENWEATHER_BASE_URL, WEATHERAPI_BASE_URL


def _fetch_openweather(lat: float, lon: float) -> Dict[str, float]:
    if not WEATHER_API_KEY:
        raise RuntimeError("WEATHER_API_KEY is not set.")

    params = {"lat": lat, "lon": lon, "appid": WEATHER_API_KEY, "units": "metric"}
    current = requests.get(f"{OPENWEATHER_BASE_URL}/weather", params=params, timeout=20)
    current.raise_for_status()
    current_payload = current.json()

    forecast = requests.get(f"{OPENWEATHER_BASE_URL}/forecast", params=params, timeout=20)
    forecast.raise_for_status()
    forecast_payload = forecast.json()

    main = current_payload.get("main", {})
    rain = current_payload.get("rain", {})

    return {
        "temperature": float(main.get("temp", 0.0)),
        "humidity": float(main.get("humidity", 0.0)),
        "rainfall": float(rain.get("1h") or rain.get("3h") or 0.0),
        "forecast_points": float(len(forecast_payload.get("list", []))),
    }


def _fetch_weatherapi(lat: float, lon: float) -> Dict[str, float]:
    if not WEATHER_API_KEY:
        raise RuntimeError("WEATHER_API_KEY is not set.")

    params = {"key": WEATHER_API_KEY, "q": f"{lat},{lon}", "days": 1}
    response = requests.get(f"{WEATHERAPI_BASE_URL}/forecast.json", params=params, timeout=20)
    response.raise_for_status()
    payload = response.json()

    current = payload.get("current", {})
    forecast = payload.get("forecast", {}).get("forecastday", [])
    rainfall = 0.0
    if forecast:
        rainfall = float(forecast[0].get("day", {}).get("totalprecip_mm", 0.0))

    return {
        "temperature": float(current.get("temp_c", 0.0)),
        "humidity": float(current.get("humidity", 0.0)),
        "rainfall": rainfall,
        "forecast_points": float(len(forecast)),
    }


def fetch_weather_snapshot(lat: float, lon: float) -> Dict[str, float]:
    try:
        return _fetch_openweather(lat, lon)
    except Exception:
        return _fetch_weatherapi(lat, lon)
