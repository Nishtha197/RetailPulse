from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import DatasetMeta
from ..schemas import DashboardKpis, DatasetStatusResponse
from ..services.analytics import (
    get_dashboard_kpis, get_revenue_trend, get_product_analytics,
    get_customer_analytics, get_order_analytics
)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/status", response_model=DatasetStatusResponse)
def get_dataset_status(db: Session = Depends(get_db)):
    """Check whether a dataset has been ingested and retrieve summary metadata."""
    meta = db.query(DatasetMeta).filter(DatasetMeta.is_active == True).first()
    if not meta:
        return DatasetStatusResponse(is_loaded=False)
    
    return DatasetStatusResponse(
        is_loaded=True,
        filename=meta.filename,
        upload_date=meta.upload_date,
        total_records=meta.total_raw_rows,
        valid_sales_records=meta.valid_sales_rows,
        cancellations=meta.cancellation_rows,
        date_min=meta.min_date.strftime("%Y-%m-%d") if meta.min_date else None,
        date_max=meta.max_date.strftime("%Y-%m-%d") if meta.max_date else None,
        total_net_revenue=meta.total_net_revenue
    )

@router.get("/kpis", response_model=DashboardKpis)
def get_kpis(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve 4 main floating KPI cards (Revenue, Orders, Customers, AOV) with trend analysis."""
    kpis = get_dashboard_kpis(db, start_date=start_date, end_date=end_date)
    if not kpis:
        raise HTTPException(
            status_code=404,
            detail="No active dataset found. Please upload the UCI Online Retail dataset."
        )
    return kpis

@router.get("/overview")
def get_dashboard_overview(db: Session = Depends(get_db)):
    """Optimized combined endpoint for fast single-call overview page rendering."""
    meta = db.query(DatasetMeta).filter(DatasetMeta.is_active == True).first()
    if not meta:
        return {"is_loaded": False}

    kpis = get_dashboard_kpis(db)
    trend = get_revenue_trend(db, timeframe="monthly")
    products = get_product_analytics(db, limit=5)
    orders = get_order_analytics(db, limit=6)
    customers = get_customer_analytics(db, limit=5)

    return {
        "is_loaded": True,
        "kpis": kpis,
        "revenue_trend": trend,
        "top_products": products.top_selling_by_revenue,
        "recent_orders": orders.recent_orders,
        "customer_segments": customers.segments,
        "dataset_meta": {
            "filename": meta.filename,
            "total_rows": meta.total_raw_rows,
            "valid_rows": meta.valid_sales_rows,
            "date_range": f"{meta.min_date.strftime('%d %b %Y')} - {meta.max_date.strftime('%d %b %Y')}" if meta.min_date and meta.max_date else ""
        }
    }
