from typing import Dict, List, Tuple
from sqlalchemy.orm import Session

from ..external_services import fetch_groundwater_timeseries, fetch_rainfall_snapshot
from ..models import GroundwaterData
from .geocode import get_state_coordinates


def _linear_regression(points: List[Tuple[float, float]]) -> Tuple[float, float]:
    if len(points) < 2:
        return 0.0, 0.0
    n = float(len(points))
    sum_x = sum(p[0] for p in points)
    sum_y = sum(p[1] for p in points)
    sum_xy = sum(p[0] * p[1] for p in points)
    sum_xx = sum(p[0] * p[0] for p in points)
    denominator = n * sum_xx - sum_x * sum_x
    if denominator == 0:
        return 0.0, 0.0
    slope = (n * sum_xy - sum_x * sum_y) / denominator
    intercept = (sum_y - slope * sum_x) / n
    return slope, intercept


def run_groundwater_analysis(db: Session, state: str) -> Dict[str, object]:
    groundwater_payload = fetch_groundwater_timeseries(state)
    records = groundwater_payload["records"]
    if not records:
        raise ValueError("No groundwater records found.")

    latitude, longitude = get_state_coordinates(db, state)
    rainfall = fetch_rainfall_snapshot(latitude, longitude)["rainfall"]

    history = []
    for record in records:
        history.append(
            {
                "year": record["year"],
                "water_level": record["water_level"],
                "rainfall": rainfall,
            }
        )

    points = [(float(item["year"]), float(item["water_level"])) for item in history]
    slope, intercept = _linear_regression(points)
    depletion_rate = abs(min(0.0, slope))
    recharge_rate = max(0.1, rainfall / 100.0)

    water_stress_index = round(depletion_rate / recharge_rate, 2)
    if water_stress_index > 1.5:
        classification = "Critical"
    elif water_stress_index > 1.0:
        classification = "Moderate"
    else:
        classification = "Safe"

    trend = "falling" if slope < 0 else "rising" if slope > 0 else "stable"

    last_year = max(item["year"] for item in history)
    predictions = []
    for step in range(1, 7):
        year_fraction = last_year + step / 12.0
        predicted = slope * year_fraction + intercept
        predictions.append({"month": f"+{step}m", "water_level": round(predicted, 3)})

    recommendations = []
    if water_stress_index > 1 or trend == "falling":
        recommendations.append("Recommend drip irrigation")
        recommendations.append("Suggest drought-resistant crops")

    for record in history:
        db.add(
            GroundwaterData(
                state=state,
                year=record["year"],
                water_level=record["water_level"],
                rainfall=record["rainfall"],
                source=groundwater_payload["source"],
            )
        )
    db.commit()

    return {
        "state": state,
        "depletion_rate": round(depletion_rate, 3),
        "recharge_rate": round(recharge_rate, 3),
        "water_stress_index": water_stress_index,
        "classification": classification,
        "trend": trend,
        "history": history,
        "predictions": predictions,
        "irrigation_recommendations": recommendations,
        "data_sources": {
            "groundwater": groundwater_payload["source"],
            "rainfall": "imd" if rainfall else "rainviewer",
        },
    }
