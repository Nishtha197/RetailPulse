from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, asc, case
from ..models import Transaction, ProductSummary, CustomerSummary, DatasetMeta
from ..schemas import (
    DashboardKpis, KpiMetric, RevenueTrendResponse, TimeSeriesPoint,
    ProductAnalyticsResponse, ProductItem, CustomerAnalyticsResponse,
    CustomerItem, CustomerSegmentSummary, OrderAnalyticsResponse,
    OrderItem, OrderVolumePoint, CountryRevenueItem
)

def format_currency(val: float) -> str:
    """Format currency in GBP standard notation (£1,234.56)."""
    if val >= 1_000_000:
        return f"£{val/1_000_000:.2f}M"
    elif val >= 1_000:
        return f"£{val/1_000:.1f}k"
    return f"£{val:,.2f}"

def format_number(val: float) -> str:
    if val >= 1_000_000:
        return f"{val/1_000_000:.2f}M"
    elif val >= 1_000:
        return f"{val/1_000:.1f}k"
    return f"{int(val):,}"

def get_dashboard_kpis(db: Session, start_date: Optional[str] = None, end_date: Optional[str] = None) -> Optional[DashboardKpis]:
    """Calculate the primary 4 KPI cards and financial performance indicators with period comparison."""
    # Check if dataset exists
    meta = db.query(DatasetMeta).filter(DatasetMeta.is_active == True).first()
    if not meta:
        return None

    # Base query for valid sales
    query = db.query(Transaction)
    
    if start_date:
        query = query.filter(Transaction.date_only >= start_date)
    if end_date:
        query = query.filter(Transaction.date_only <= end_date)

    valid_tx = query.filter(Transaction.is_cancelled == False, Transaction.quantity > 0)
    cancelled_tx = query.filter(Transaction.is_cancelled == True)

    # Core aggregations
    gross_sales = valid_tx.with_entities(func.sum(Transaction.line_total)).scalar() or 0.0
    returns_val = cancelled_tx.with_entities(func.sum(func.abs(Transaction.line_total))).scalar() or 0.0
    net_revenue = max(0.0, round(gross_sales - returns_val, 2))

    total_orders = valid_tx.with_entities(func.count(func.distinct(Transaction.invoice_no))).scalar() or 0
    total_customers = valid_tx.filter(Transaction.customer_id != None).with_entities(
        func.count(func.distinct(Transaction.customer_id))
    ).scalar() or 0
    total_items = valid_tx.with_entities(func.sum(Transaction.quantity)).scalar() or 0

    aov = round(gross_sales / total_orders, 2) if total_orders > 0 else 0.0
    return_rate = round((returns_val / gross_sales * 100), 2) if gross_sales > 0 else 0.0

    # Period comparison if date filters are applied
    # Compare with equivalent previous window
    prev_rev, prev_orders, prev_cust, prev_aov = None, None, None, None
    if start_date and end_date:
        try:
            d_start = datetime.strptime(start_date, "%Y-%m-%d")
            d_end = datetime.strptime(end_date, "%Y-%m-%d")
            delta_days = (d_end - d_start).days + 1
            prev_d_end = d_start - timedelta(days=1)
            prev_d_start = prev_d_end - timedelta(days=delta_days - 1)
            
            p_start_str = prev_d_start.strftime("%Y-%m-%d")
            p_end_str = prev_d_end.strftime("%Y-%m-%d")

            prev_tx = db.query(Transaction).filter(
                Transaction.date_only >= p_start_str,
                Transaction.date_only <= p_end_str,
                Transaction.is_cancelled == False,
                Transaction.quantity > 0
            )
            prev_rev = prev_tx.with_entities(func.sum(Transaction.line_total)).scalar() or 0.0
            prev_orders = prev_tx.with_entities(func.count(func.distinct(Transaction.invoice_no))).scalar() or 0
            prev_cust = prev_tx.filter(Transaction.customer_id != None).with_entities(
                func.count(func.distinct(Transaction.customer_id))
            ).scalar() or 0
            prev_aov = round(prev_rev / prev_orders, 2) if prev_orders > 0 else 0.0
        except Exception:
            pass

    def build_kpi(title: str, current: float, previous: Optional[float], is_currency: bool = False) -> KpiMetric:
        pct = None
        trend = "neutral"
        if previous is not None and previous > 0:
            pct = round(((current - previous) / previous) * 100, 1)
            trend = "up" if pct > 0 else ("down" if pct < 0 else "neutral")
        fmt = format_currency(current) if is_currency else format_number(current)
        return KpiMetric(
            title=title,
            value=round(current, 2),
            formatted_value=fmt,
            previous_value=round(previous, 2) if previous is not None else None,
            change_pct=pct,
            trend=trend,
            unit="£" if is_currency else ""
        )

    return DashboardKpis(
        total_revenue=build_kpi("Total Revenue", net_revenue, prev_rev, is_currency=True),
        total_orders=build_kpi("Total Orders", float(total_orders), float(prev_orders) if prev_orders else None),
        total_customers=build_kpi("Total Customers", float(total_customers), float(prev_cust) if prev_cust else None),
        average_order_value=build_kpi("Average Order Value", aov, prev_aov, is_currency=True),
        net_sales=net_revenue,
        gross_sales=round(gross_sales, 2),
        total_returns_amount=round(returns_val, 2),
        return_rate_pct=return_rate,
        total_items_sold=int(total_items)
    )

def get_revenue_trend(db: Session, timeframe: str = "monthly", start_date: Optional[str] = None, end_date: Optional[str] = None) -> RevenueTrendResponse:
    """Group revenue and order counts by day, week, or month."""
    query = db.query(Transaction).filter(Transaction.is_cancelled == False, Transaction.quantity > 0)
    
    if start_date:
        query = query.filter(Transaction.date_only >= start_date)
    if end_date:
        query = query.filter(Transaction.date_only <= end_date)

    if timeframe == "daily":
        group_col = Transaction.date_only
    elif timeframe == "weekly":
        # SQLite strftime for week: '%Y-W%W'
        group_col = func.strftime('%Y-W%W', Transaction.invoice_date)
    else: # monthly (default)
        group_col = Transaction.year_month

    results = query.with_entities(
        group_col.label("time_period"),
        func.sum(Transaction.line_total).label("rev"),
        func.count(func.distinct(Transaction.invoice_no)).label("orders"),
        func.sum(Transaction.quantity).label("qty")
    ).group_by(group_col).order_by(group_col.asc()).all()

    points = [
        TimeSeriesPoint(
            date=str(r.time_period),
            revenue=round(float(r.rev or 0.0), 2),
            orders=int(r.orders or 0),
            quantity=int(r.qty or 0)
        )
        for r in results
    ]

    return RevenueTrendResponse(timeframe=timeframe, points=points)

def get_product_analytics(db: Session, limit: int = 10) -> ProductAnalyticsResponse:
    """Retrieve top-selling products by revenue and quantity, and lowest-performing items."""
    total_products = db.query(ProductSummary).count()

    top_rev = db.query(ProductSummary).order_by(ProductSummary.total_revenue.desc()).limit(limit).all()
    top_qty = db.query(ProductSummary).order_by(ProductSummary.total_quantity.desc()).limit(limit).all()
    lowest = db.query(ProductSummary).filter(ProductSummary.total_revenue > 0).order_by(ProductSummary.total_revenue.asc()).limit(limit).all()

    def map_prod(p: ProductSummary) -> ProductItem:
        return ProductItem(
            stock_code=p.stock_code,
            description=p.description or "Unknown",
            total_quantity=p.total_quantity,
            total_revenue=p.total_revenue,
            order_count=p.order_count,
            return_count=p.return_count,
            avg_unit_price=p.avg_unit_price
        )

    return ProductAnalyticsResponse(
        top_selling_by_revenue=[map_prod(p) for p in top_rev],
        top_selling_by_quantity=[map_prod(p) for p in top_qty],
        lowest_performing=[map_prod(p) for p in lowest],
        total_unique_products=total_products
    )

def get_customer_analytics(db: Session, limit: int = 50) -> CustomerAnalyticsResponse:
    """Provide customer counts, repeat purchase rate, customer lifetime value, and RFM segment breakdown."""
    total_cust = db.query(CustomerSummary).count()
    if total_cust == 0:
        return CustomerAnalyticsResponse(
            total_unique_customers=0,
            repeat_customers=0,
            repeat_customer_rate=0.0,
            one_time_buyers=0,
            avg_customer_lifetime_value=0.0,
            segments=[],
            top_customers=[]
        )

    repeat_cust = db.query(CustomerSummary).filter(CustomerSummary.total_orders > 1).count()
    one_time = total_cust - repeat_cust
    repeat_rate = round((repeat_cust / total_cust) * 100, 2)

    total_rev = db.query(func.sum(CustomerSummary.total_spend)).scalar() or 0.0
    avg_clv = round(total_rev / total_cust, 2)

    # Segment aggregations
    seg_results = db.query(
        CustomerSummary.segment,
        func.count(CustomerSummary.customer_id).label("c_count"),
        func.sum(CustomerSummary.total_spend).label("c_spend"),
        func.sum(CustomerSummary.total_orders).label("c_orders")
    ).group_by(CustomerSummary.segment).order_by(desc("c_spend")).all()

    segments = []
    for s in seg_results:
        c_count = int(s.c_count)
        c_spend = float(s.c_spend or 0.0)
        c_orders = int(s.c_orders or 0)
        segments.append(CustomerSegmentSummary(
            segment=s.segment,
            customer_count=c_count,
            pct_of_customers=round((c_count / total_cust) * 100, 1),
            total_revenue=round(c_spend, 2),
            pct_of_revenue=round((c_spend / total_rev * 100), 1) if total_rev > 0 else 0.0,
            avg_order_value=round(c_spend / c_orders, 2) if c_orders > 0 else 0.0,
            avg_spend_per_customer=round(c_spend / c_count, 2) if c_count > 0 else 0.0
        ))

    top_customers_rows = db.query(CustomerSummary).order_by(CustomerSummary.total_spend.desc()).limit(limit).all()
    top_customers = [
        CustomerItem(
            customer_id=c.customer_id,
            country=c.country,
            first_purchase=c.first_purchase.strftime("%Y-%m-%d") if c.first_purchase else None,
            last_purchase=c.last_purchase.strftime("%Y-%m-%d") if c.last_purchase else None,
            total_orders=c.total_orders,
            total_spend=c.total_spend,
            total_quantity=c.total_quantity,
            recency_days=c.recency_days,
            frequency=c.frequency,
            monetary=c.monetary,
            r_score=c.r_score,
            f_score=c.f_score,
            m_score=c.m_score,
            rfm_score=c.rfm_score,
            segment=c.segment
        )
        for c in top_customers_rows
    ]

    return CustomerAnalyticsResponse(
        total_unique_customers=total_cust,
        repeat_customers=repeat_cust,
        repeat_customer_rate=repeat_rate,
        one_time_buyers=one_time,
        avg_customer_lifetime_value=avg_clv,
        segments=segments,
        top_customers=top_customers
    )

def get_order_analytics(db: Session, limit: int = 20) -> OrderAnalyticsResponse:
    """Analyze invoices, cancellations, return rates, average items per order, and recent transactions."""
    total_invoices = db.query(func.count(func.distinct(Transaction.invoice_no))).scalar() or 0
    cancelled_count = db.query(func.count(func.distinct(Transaction.invoice_no))).filter(Transaction.is_cancelled == True).scalar() or 0
    valid_count = max(0, total_invoices - cancelled_count)

    cancel_rate = round((cancelled_count / total_invoices * 100), 2) if total_invoices > 0 else 0.0

    valid_sales = db.query(Transaction).filter(Transaction.is_cancelled == False, Transaction.quantity > 0)
    gross_rev = valid_sales.with_entities(func.sum(Transaction.line_total)).scalar() or 0.0
    aov = round(gross_rev / valid_count, 2) if valid_count > 0 else 0.0

    total_qty = valid_sales.with_entities(func.sum(Transaction.quantity)).scalar() or 0
    avg_items = round(total_qty / valid_count, 1) if valid_count > 0 else 0.0

    # Volume trends by month
    monthly_volumes = db.query(
        Transaction.year_month.label("ym"),
        func.count(func.distinct(case((Transaction.is_cancelled == False, Transaction.invoice_no), else_=None))).label("valid_orders"),
        func.count(func.distinct(case((Transaction.is_cancelled == True, Transaction.invoice_no), else_=None))).label("cancelled_orders")
    ).group_by(Transaction.year_month).order_by(Transaction.year_month.asc()).all()

    trends = [
        OrderVolumePoint(
            date=m.ym,
            orders=int(m.valid_orders or 0),
            cancelled_orders=int(m.cancelled_orders or 0)
        )
        for m in monthly_volumes
    ]

    # Recent orders (grouped by invoice_no)
    recent_invoices = db.query(
        Transaction.invoice_no,
        Transaction.customer_id,
        Transaction.invoice_date,
        Transaction.country,
        Transaction.is_cancelled,
        func.sum(Transaction.quantity).label("total_qty"),
        func.sum(Transaction.line_total).label("total_rev")
    ).group_by(Transaction.invoice_no).order_by(Transaction.invoice_date.desc()).limit(limit).all()

    recent_orders = [
        OrderItem(
            invoice_no=r.invoice_no,
            customer_id=r.customer_id or "Anonymous",
            invoice_date=r.invoice_date.strftime("%Y-%m-%d %H:%M"),
            quantity=int(r.total_qty or 0),
            revenue=round(float(r.total_rev or 0.0), 2),
            country=r.country,
            is_cancelled=bool(r.is_cancelled),
            status="Cancelled" if r.is_cancelled else "Completed"
        )
        for r in recent_invoices
    ]

    return OrderAnalyticsResponse(
        total_invoices=total_invoices,
        valid_orders_count=valid_count,
        cancelled_invoices_count=cancelled_count,
        cancellation_rate_pct=cancel_rate,
        avg_order_value=aov,
        avg_items_per_order=avg_items,
        order_volume_trends=trends,
        recent_orders=recent_orders
    )

def get_country_distribution(db: Session, limit: int = 10) -> List[CountryRevenueItem]:
    """Calculate geographic revenue breakdown and international market share."""
    total_rev = db.query(func.sum(Transaction.line_total)).filter(Transaction.is_cancelled == False, Transaction.quantity > 0).scalar() or 0.0

    country_data = db.query(
        Transaction.country,
        func.sum(Transaction.line_total).label("rev"),
        func.count(func.distinct(Transaction.invoice_no)).label("orders"),
        func.count(func.distinct(Transaction.customer_id)).label("customers")
    ).filter(
        Transaction.is_cancelled == False,
        Transaction.quantity > 0
    ).group_by(Transaction.country).order_by(desc("rev")).limit(limit).all()

    items = []
    for c in country_data:
        rev = float(c.rev or 0.0)
        share = round((rev / total_rev * 100), 2) if total_rev > 0 else 0.0
        items.append(CountryRevenueItem(
            country=c.country,
            revenue=round(rev, 2),
            order_count=int(c.orders or 0),
            customer_count=int(c.customers or 0),
            revenue_share_pct=share
        ))

    return items
