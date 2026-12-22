from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas import BusinessInsightsResponse
from ..services.insights_engine import generate_business_insights

router = APIRouter(prefix="/api/insights", tags=["Business Insights"])

@router.get("", response_model=BusinessInsightsResponse)
def get_insights(db: Session = Depends(get_db)):
    """Retrieve evidence-based business insights computed from current database transactions."""
    return generate_business_insights(db)
