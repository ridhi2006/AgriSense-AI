from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import GroundwaterAnalysisResponse
from ..services import run_groundwater_analysis

router = APIRouter(prefix="/api", tags=["groundwater-analysis"])


@router.get("/groundwater-analysis", response_model=GroundwaterAnalysisResponse)
def groundwater_analysis(state: str, db: Session = Depends(get_db)):
    try:
        return run_groundwater_analysis(db, state)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
