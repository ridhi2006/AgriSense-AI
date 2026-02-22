from typing import Dict, List
import requests

from ..config import GROUNDWATER_API_KEY, WRIS_BASE_URL, CGWB_BASE_URL


def _normalize_records(records: List[dict]) -> List[dict]:
    normalized = []
    for record in records:
        year = record.get("year") or record.get("Year") or record.get("YEAR")
        level = record.get("water_level") or record.get("waterlevel") or record.get("WaterLevel")
        if year is None or level is None:
            continue
        normalized.append({"year": int(year), "water_level": float(level)})
    return normalized


def _fetch_wris(state: str) -> List[dict]:
    if not WRIS_BASE_URL:
        raise RuntimeError("WRIS_BASE_URL is not configured.")

    params = {"state": state}
    if GROUNDWATER_API_KEY:
        params["apikey"] = GROUNDWATER_API_KEY

    response = requests.get(WRIS_BASE_URL, params=params, timeout=20)
    response.raise_for_status()
    payload = response.json()
    records = payload.get("records") or payload.get("data") or payload
    if not isinstance(records, list):
        raise ValueError("WRIS response missing records list.")
    return _normalize_records(records)


def _fetch_cgwb(state: str) -> List[dict]:
    if not CGWB_BASE_URL:
        raise RuntimeError("CGWB_BASE_URL is not configured.")

    params = {"state": state}
    if GROUNDWATER_API_KEY:
        params["apikey"] = GROUNDWATER_API_KEY

    response = requests.get(CGWB_BASE_URL, params=params, timeout=20)
    response.raise_for_status()
    payload = response.json()
    records = payload.get("records") or payload.get("data") or payload
    if not isinstance(records, list):
        raise ValueError("CGWB response missing records list.")
    return _normalize_records(records)


def fetch_groundwater_timeseries(state: str) -> Dict[str, object]:
    try:
        records = _fetch_wris(state)
        return {"source": "wris", "records": records}
    except Exception:
        records = _fetch_cgwb(state)
        return {"source": "cgwb", "records": records}
