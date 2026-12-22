from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ProductSummary, Transaction
from ..schemas import ProductAnalyticsResponse, ProductItem
from ..services.analytics import get_product_analytics

router = APIRouter(prefix="/api/products", tags=["Product Analytics"])

@router.get("", response_model=ProductAnalyticsResponse)
def get_products_overview(
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieve top-selling products by revenue, volume, and lowest-performing items."""
    return get_product_analytics(db, limit=limit)

@router.get("/list")
def list_products(
    search: Optional[str] = None,
    sort_by: str = Query("total_revenue", pattern="^(total_revenue|total_quantity|order_count|return_count)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Paginated product list with search and dynamic sorting."""
    query = db.query(ProductSummary)
    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (ProductSummary.stock_code.ilike(search_filter)) |
            (ProductSummary.description.ilike(search_filter))
        )

    sort_column = getattr(ProductSummary, sort_by)
    if sort_order == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column.asc())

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
                "stock_code": p.stock_code,
                "description": p.description,
                "total_quantity": p.total_quantity,
                "total_revenue": p.total_revenue,
                "order_count": p.order_count,
                "return_count": p.return_count,
                "avg_unit_price": p.avg_unit_price
            }
            for p in items
        ]
    }

@router.get("/{stock_code}")
def get_product_detail(stock_code: str, db: Session = Depends(get_db)):
    """Retrieve detailed historical transaction statistics for a specific product SKU."""
    product = db.query(ProductSummary).filter(ProductSummary.stock_code == stock_code).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product with code '{stock_code}' not found.")
    
    # Recent purchases for this product
    recent_tx = db.query(Transaction).filter(
        Transaction.stock_code == stock_code
    ).order_by(Transaction.invoice_date.desc()).limit(10).all()

    return {
        "product": {
            "stock_code": product.stock_code,
            "description": product.description,
            "total_quantity": product.total_quantity,
            "total_revenue": product.total_revenue,
            "order_count": product.order_count,
            "return_count": product.return_count,
            "avg_unit_price": product.avg_unit_price
        },
        "recent_transactions": [
            {
                "invoice_no": t.invoice_no,
                "date": t.invoice_date.strftime("%Y-%m-%d"),
                "quantity": t.quantity,
                "unit_price": t.unit_price,
                "line_total": t.line_total,
                "customer_id": t.customer_id,
                "country": t.country
            }
            for t in recent_tx
        ]
    }
