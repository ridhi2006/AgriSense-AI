from typing import Dict, List
import requests

from ..config import DATA_GOV_IN_API_KEY, DATA_GOV_IN_CROP_RESOURCE_ID


def _fetch_crop_records(state: str) -> List[dict]:
    if not DATA_GOV_IN_API_KEY or not DATA_GOV_IN_CROP_RESOURCE_ID:
        raise RuntimeError("Crop dataset is not configured.")

    url = f"https://api.data.gov.in/resource/{DATA_GOV_IN_CROP_RESOURCE_ID}"
    params = {
        "api-key": DATA_GOV_IN_API_KEY,
        "format": "json",
        "filters[state]": state,
        "limit": 500,
    }
    response = requests.get(url, params=params, timeout=20)
    response.raise_for_status()
    payload = response.json()
    records = payload.get("records", [])
    if not records:
        raise ValueError("Crop dataset returned no records for state.")
    return records


def _normalize_value(value: float, min_value: float, max_value: float) -> float:
    if max_value == min_value:
        return 1.0
    return max(0.0, min(1.0, (value - min_value) / (max_value - min_value)))


def recommend_crops(state: str, base_score: float) -> List[Dict[str, object]]:
    records = _fetch_crop_records(state)
    crops = []
    values = []
    for record in records:
        crop = record.get("crop") or record.get("crop_name") or record.get("Crop")
        value = record.get("yield") or record.get("production") or record.get("Yield")
        if crop and value is not None:
            crops.append((str(crop).strip(), float(value)))
            values.append(float(value))

    if not crops:
        raise ValueError("Crop dataset missing crop names or production values.")

    min_val, max_val = min(values), max(values)
    recommendations = []
    for crop, value in crops:
        crop_factor = _normalize_value(value, min_val, max_val)
        suitability = round(base_score * crop_factor, 2)
        category = "Best" if suitability >= 75 else "Moderate" if suitability >= 50 else "Not Recommended"
        recommendations.append(
            {"name": crop, "suitability_score": suitability, "category": category}
        )

    recommendations.sort(key=lambda item: item["suitability_score"], reverse=True)
    return recommendations[:3]
