from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import SoilAnalysisResponse
from ..services import run_soil_analysis

router = APIRouter(prefix="/api", tags=["soil-analysis"])


@router.get("/soil-analysis", response_model=SoilAnalysisResponse)
def soil_analysis(state: str, db: Session = Depends(get_db)):
    try:
        return run_soil_analysis(db, state)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
