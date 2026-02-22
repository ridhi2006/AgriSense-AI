from typing import Dict, List
from pydantic import BaseModel


class GroundwaterPoint(BaseModel):
    year: int
    water_level: float
    rainfall: float


class GroundwaterPrediction(BaseModel):
    month: str
    water_level: float


class GroundwaterAnalysisResponse(BaseModel):
    state: str
    depletion_rate: float
    recharge_rate: float
    water_stress_index: float
    classification: str
    trend: str
    history: List[GroundwaterPoint]
    predictions: List[GroundwaterPrediction]
    irrigation_recommendations: List[str]
    data_sources: Dict[str, str]
