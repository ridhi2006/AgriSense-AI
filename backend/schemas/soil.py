from typing import Dict, List
from pydantic import BaseModel


class CropRecommendation(BaseModel):
    name: str
    suitability_score: float
    category: str


class SoilAnalysisResponse(BaseModel):
    state: str
    soil_type: str
    ph_value: float
    nitrogen_level: float
    organic_matter: float
    water_retention: float
    climate_summary: Dict[str, float]
    soil_health_score: float
    crop_suitability_score: float
    suitability_category: str
    crop_recommendations: List[CropRecommendation]
    data_sources: Dict[str, str]
