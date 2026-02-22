from typing import Dict
from sqlalchemy.orm import Session

from ..external_services import fetch_soil_indicators, fetch_weather_snapshot, fetch_rainfall_snapshot
from ..models import SoilData
from .geocode import get_state_coordinates
from .crop_suitability import recommend_crops


def _score_range(value: float, ideal_min: float, ideal_max: float) -> float:
    if ideal_min <= value <= ideal_max:
        return 1.0
    if value < ideal_min:
        return max(0.0, 1.0 - (ideal_min - value) / ideal_min)
    return max(0.0, 1.0 - (value - ideal_max) / ideal_max)


def run_soil_analysis(db: Session, state: str) -> Dict[str, object]:
    latitude, longitude = get_state_coordinates(db, state)
    soil = fetch_soil_indicators(state, latitude, longitude)
    climate = fetch_weather_snapshot(latitude, longitude)
    rainfall = fetch_rainfall_snapshot(latitude, longitude)

    ph_balance = _score_range(soil["ph_value"], 6.0, 7.5)
    nitrogen_quality = _score_range(soil["nitrogen_level"], 40.0, 120.0)
    water_retention_score = _score_range(soil["water_retention"], 20.0, 70.0)
    organic_score = _score_range(soil["organic_matter"], 1.5, 4.5)

    soil_health_score = round((ph_balance + nitrogen_quality + water_retention_score + organic_score) / 4.0 * 100, 2)

    climate_match_weight = _score_range(climate["temperature"], 18.0, 32.0)
    water_availability_weight = _score_range(rainfall["rainfall"], 5.0, 50.0)
    soil_match_weight = soil_health_score / 100.0

    crop_suitability_score = round(
        (soil_match_weight * 0.5 + climate_match_weight * 0.3 + water_availability_weight * 0.2) * 100,
        2,
    )
    suitability_category = "Best" if crop_suitability_score >= 75 else "Moderate" if crop_suitability_score >= 50 else "Not Recommended"

    recommendations = recommend_crops(state, crop_suitability_score)

    db.add(
        SoilData(
            state=state,
            soil_type=soil["soil_type"],
            ph_value=soil["ph_value"],
            nitrogen_level=soil["nitrogen_level"],
            organic_matter=soil["organic_matter"],
            water_retention=soil["water_retention"],
            source=soil["source"],
        )
    )
    db.commit()

    return {
        "state": state,
        "soil_type": soil["soil_type"],
        "ph_value": soil["ph_value"],
        "nitrogen_level": soil["nitrogen_level"],
        "organic_matter": soil["organic_matter"],
        "water_retention": soil["water_retention"],
        "climate_summary": {
            "temperature": climate["temperature"],
            "humidity": climate["humidity"],
            "rainfall": rainfall["rainfall"],
        },
        "soil_health_score": soil_health_score,
        "crop_suitability_score": crop_suitability_score,
        "suitability_category": suitability_category,
        "crop_recommendations": recommendations,
        "data_sources": {
            "soil": soil["source"],
            "weather": climate.get("source", "openweather"),
            "rainfall": rainfall.get("source", "imd") if isinstance(rainfall, dict) else "imd",
        },
    }
