from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import CustomerSummary, Transaction
from ..schemas import CustomerAnalyticsResponse
from ..services.analytics import get_customer_analytics

router = APIRouter(prefix="/api/customers", tags=["Customer Analytics"])

@router.get("", response_model=CustomerAnalyticsResponse)
def get_customers_overview(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """Retrieve full customer analytics: unique counts, repeat rates, CLV, and RFM segments."""
    return get_customer_analytics(db, limit=limit)

@router.get("/list")
def list_customers(
    segment: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: str = Query("total_spend", pattern="^(total_spend|total_orders|recency_days|total_quantity)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Paginated customer database with RFM filter, customer ID search, and sorting."""
    query = db.query(CustomerSummary)

    if segment and segment != "All":
        query = query.filter(CustomerSummary.segment == segment)

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (CustomerSummary.customer_id.ilike(search_term)) |
            (CustomerSummary.country.ilike(search_term))
        )

    sort_col = getattr(CustomerSummary, sort_by)
    if sort_order == "desc":
        query = query.order_by(sort_col.desc())
    else:
        query = query.order_by(sort_col.asc())

    total_count = query.count()
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()

    return {
        "total": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": (total_count + page_size - 1) // page_size if page_size else 1,
        "items": [
            {
                "customer_id": c.customer_id,
                "country": c.country,
                "first_purchase": c.first_purchase.strftime("%Y-%m-%d") if c.first_purchase else None,
                "last_purchase": c.last_purchase.strftime("%Y-%m-%d") if c.last_purchase else None,
                "total_orders": c.total_orders,
                "total_spend": c.total_spend,
                "total_quantity": c.total_quantity,
                "recency_days": c.recency_days,
                "frequency": c.frequency,
                "monetary": c.monetary,
                "r_score": c.r_score,
                "f_score": c.f_score,
                "m_score": c.m_score,
                "rfm_score": c.rfm_score,
                "segment": c.segment
            }
            for c in items
        ]
    }

@router.get("/{customer_id}")
def get_customer_profile(customer_id: str, db: Session = Depends(get_db)):
    """Retrieve full 360-degree profile and purchase history for an individual customer."""
    customer = db.query(CustomerSummary).filter(CustomerSummary.customer_id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail=f"Customer '{customer_id}' not found.")

    # Invoices for this customer
    invoices = db.query(Transaction).filter(
        Transaction.customer_id == customer_id
    ).order_by(Transaction.invoice_date.desc()).limit(25).all()

    return {
        "profile": {
            "customer_id": customer.customer_id,
            "country": customer.country,
            "segment": customer.segment,
            "rfm_score": customer.rfm_score,
            "r_score": customer.r_score,
            "f_score": customer.f_score,
            "m_score": customer.m_score,
            "total_spend": customer.total_spend,
            "total_orders": customer.total_orders,
            "total_quantity": customer.total_quantity,
            "recency_days": customer.recency_days,
            "first_purchase": customer.first_purchase.strftime("%Y-%m-%d") if customer.first_purchase else None,
            "last_purchase": customer.last_purchase.strftime("%Y-%m-%d") if customer.last_purchase else None
        },
        "recent_invoices": [
            {
                "invoice_no": t.invoice_no,
                "date": t.invoice_date.strftime("%Y-%m-%d %H:%M"),
                "stock_code": t.stock_code,
                "description": t.description,
                "quantity": t.quantity,
                "unit_price": t.unit_price,
                "line_total": t.line_total,
                "is_cancelled": t.is_cancelled
            }
            for t in invoices
        ]
    }
