from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models import Transaction
from ..schemas import OrderAnalyticsResponse
from ..services.analytics import get_order_analytics

router = APIRouter(prefix="/api/orders", tags=["Order Analytics"])

@router.get("", response_model=OrderAnalyticsResponse)
def get_orders_overview(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieve macro order metrics: volume trends, cancellation rates, and recent transactions."""
    return get_order_analytics(db, limit=limit)

@router.get("/list")
def list_orders(
    status: Optional[str] = Query("All", pattern="^(All|Completed|Cancelled)$"),
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Paginated list of aggregated invoices with cancellation filter and search."""
    query = db.query(
        Transaction.invoice_no,
        Transaction.customer_id,
        Transaction.invoice_date,
        Transaction.country,
        Transaction.is_cancelled,
        func.sum(Transaction.quantity).label("total_quantity"),
        func.sum(Transaction.line_total).label("total_revenue")
    )

    if status == "Completed":
        query = query.filter(Transaction.is_cancelled == False)
    elif status == "Cancelled":
        query = query.filter(Transaction.is_cancelled == True)

    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Transaction.invoice_no.ilike(search_filter)) |
            (Transaction.customer_id.ilike(search_filter))
        )

    grouped_query = query.group_by(Transaction.invoice_no)

    # Count total distinct invoices matching filter
    total_count = grouped_query.count()

    offset = (page - 1) * page_size
    orders_rows = grouped_query.order_by(Transaction.invoice_date.desc()).offset(offset).limit(page_size).all()

    return {
        "total": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": (total_count + page_size - 1) // page_size if page_size else 1,
        "items": [
            {
                "invoice_no": r.invoice_no,
                "customer_id": r.customer_id or "Anonymous",
                "invoice_date": r.invoice_date.strftime("%Y-%m-%d %H:%M"),
                "country": r.country,
                "quantity": int(r.total_quantity or 0),
                "revenue": round(float(r.total_revenue or 0.0), 2),
                "is_cancelled": bool(r.is_cancelled),
                "status": "Cancelled" if r.is_cancelled else "Completed"
            }
            for r in orders_rows
        ]
    }

@router.get("/{invoice_no}")
def get_order_line_items(invoice_no: str, db: Session = Depends(get_db)):
    """Retrieve detailed itemized products and prices for a specific invoice."""
    items = db.query(Transaction).filter(Transaction.invoice_no == invoice_no).all()
    if not items:
        raise HTTPException(status_code=404, detail=f"Invoice '{invoice_no}' not found.")

    header = items[0]
    total_amount = sum(i.line_total for i in items)
    total_qty = sum(i.quantity for i in items)

    return {
        "invoice_no": invoice_no,
        "customer_id": header.customer_id or "Anonymous",
        "invoice_date": header.invoice_date.strftime("%Y-%m-%d %H:%M"),
        "country": header.country,
        "is_cancelled": header.is_cancelled,
        "status": "Cancelled" if header.is_cancelled else "Completed",
        "total_amount": round(total_amount, 2),
        "total_quantity": total_qty,
        "line_items": [
            {
                "stock_code": i.stock_code,
                "description": i.description,
                "quantity": i.quantity,
                "unit_price": i.unit_price,
                "line_total": i.line_total
            }
            for i in items
        ]
    }
