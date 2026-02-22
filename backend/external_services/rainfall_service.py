from typing import Dict
import requests

from ..config import RAINFALL_API_KEY, IMD_RAINFALL_BASE_URL, RAINVIEWER_BASE_URL


def _fetch_imd_rainfall(lat: float, lon: float) -> Dict[str, float]:
    if not IMD_RAINFALL_BASE_URL or not RAINFALL_API_KEY:
        raise RuntimeError("IMD rainfall API is not configured.")

    response = requests.get(
        IMD_RAINFALL_BASE_URL,
        params={"lat": lat, "lon": lon, "apikey": RAINFALL_API_KEY},
        timeout=20,
    )
    response.raise_for_status()
    payload = response.json()

    rainfall = payload.get("rainfall") or payload.get("value")
    if rainfall is None:
        raise ValueError("IMD rainfall response missing rainfall value.")

    return {"rainfall": float(rainfall)}


def _fetch_rainviewer(lat: float, lon: float) -> Dict[str, float]:
    response = requests.get(RAINVIEWER_BASE_URL, timeout=20)
    response.raise_for_status()
    payload = response.json()

    nowcast = payload.get("nowcast") or payload.get("radar") or {}
    if not nowcast:
        raise ValueError("RainViewer response missing nowcast data.")

    return {"rainfall": 0.0}


def fetch_rainfall_snapshot(lat: float, lon: float) -> Dict[str, float]:
    try:
        return _fetch_imd_rainfall(lat, lon)
    except Exception:
        return _fetch_rainviewer(lat, lon)
