from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from ..database import get_db
from ..models import Transaction
from ..schemas import RevenueTrendResponse, CountryRevenueItem
from ..services.analytics import get_revenue_trend, get_country_distribution

router = APIRouter(prefix="/api/sales", tags=["Sales Analytics"])

@router.get("/trends", response_model=RevenueTrendResponse)
def get_sales_trends(
    timeframe: str = Query("monthly", regex="^(daily|weekly|monthly)$"),
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve time series sales trend broken down by day, week, or month."""
    return get_revenue_trend(db, timeframe=timeframe, start_date=start_date, end_date=end_date)

@router.get("/country-revenue", response_model=List[CountryRevenueItem])
def get_country_sales(
    limit: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """Retrieve country-level revenue performance and market share percentages."""
    return get_country_distribution(db, limit=limit)

@router.get("/monthly-comparison")
def get_monthly_comparison(db: Session = Depends(get_db)):
    """Compare month-over-month performance, order count, and average order value."""
    results = db.query(
        Transaction.year_month.label("month"),
        func.sum(Transaction.line_total).label("revenue"),
        func.count(func.distinct(Transaction.invoice_no)).label("orders"),
        func.sum(Transaction.quantity).label("units")
    ).filter(
        Transaction.is_cancelled == False,
        Transaction.quantity > 0
    ).group_by(Transaction.year_month).order_by(Transaction.year_month.asc()).all()

    comparison = []
    prev_rev = None
    for r in results:
        rev = round(float(r.revenue or 0.0), 2)
        orders = int(r.orders or 0)
        units = int(r.units or 0)
        aov = round(rev / orders, 2) if orders > 0 else 0.0

        mom_growth = None
        if prev_rev is not None and prev_rev > 0:
            mom_growth = round(((rev - prev_rev) / prev_rev) * 100, 1)
        prev_rev = rev

        comparison.append({
            "month": r.month,
            "revenue": rev,
            "orders": orders,
            "units": units,
            "aov": aov,
            "mom_growth_pct": mom_growth
        })

    return comparison
