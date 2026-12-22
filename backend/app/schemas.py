from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# --- Common / Status Schemas ---
class DatasetStatusResponse(BaseModel):
    is_loaded: bool
    filename: Optional[str] = None
    upload_date: Optional[datetime] = None
    total_records: int = 0
    valid_sales_records: int = 0
    cancellations: int = 0
    date_min: Optional[str] = None
    date_max: Optional[str] = None
    total_net_revenue: float = 0.0

# --- KPI Card Schemas ---
class KpiMetric(BaseModel):
    title: str
    value: float
    formatted_value: str
    previous_value: Optional[float] = None
    change_pct: Optional[float] = None
    trend: str # "up", "down", "neutral"
    unit: Optional[str] = ""

class DashboardKpis(BaseModel):
    total_revenue: KpiMetric
    total_orders: KpiMetric
    total_customers: KpiMetric
    average_order_value: KpiMetric
    net_sales: float
    gross_sales: float
    total_returns_amount: float
    return_rate_pct: float
    total_items_sold: int

# --- Trend Schemas ---
class TimeSeriesPoint(BaseModel):
    date: str
    revenue: float
    orders: int
    quantity: int

class RevenueTrendResponse(BaseModel):
    timeframe: str # "daily", "weekly", "monthly"
    points: List[TimeSeriesPoint]

# --- Product Analytics Schemas ---
class ProductItem(BaseModel):
    stock_code: str
    description: str
    total_quantity: int
    total_revenue: float
    order_count: int
    return_count: int
    avg_unit_price: float

class ProductAnalyticsResponse(BaseModel):
    top_selling_by_revenue: List[ProductItem]
    top_selling_by_quantity: List[ProductItem]
    lowest_performing: List[ProductItem]
    total_unique_products: int

# --- Customer Analytics Schemas ---
class CustomerItem(BaseModel):
    customer_id: str
    country: str
    first_purchase: Optional[str] = None
    last_purchase: Optional[str] = None
    total_orders: int
    total_spend: float
    total_quantity: int
    recency_days: int
    frequency: int
    monetary: float
    r_score: int
    f_score: int
    m_score: int
    rfm_score: str
    segment: str

class CustomerSegmentSummary(BaseModel):
    segment: str
    customer_count: int
    pct_of_customers: float
    total_revenue: float
    pct_of_revenue: float
    avg_order_value: float
    avg_spend_per_customer: float

class CustomerAnalyticsResponse(BaseModel):
    total_unique_customers: int
    repeat_customers: int
    repeat_customer_rate: float
    one_time_buyers: int
    avg_customer_lifetime_value: float
    segments: List[CustomerSegmentSummary]
    top_customers: List[CustomerItem]

# --- Order Analytics Schemas ---
class OrderItem(BaseModel):
    invoice_no: str
    customer_id: Optional[str] = None
    invoice_date: str
    quantity: int
    revenue: float
    country: str
    is_cancelled: bool
    status: str

class OrderVolumePoint(BaseModel):
    date: str
    orders: int
    cancelled_orders: int

class OrderAnalyticsResponse(BaseModel):
    total_invoices: int
    valid_orders_count: int
    cancelled_invoices_count: int
    cancellation_rate_pct: float
    avg_order_value: float
    avg_items_per_order: float
    order_volume_trends: List[OrderVolumePoint]
    recent_orders: List[OrderItem]

# --- Country Analytics Schemas ---
class CountryRevenueItem(BaseModel):
    country: str
    revenue: float
    order_count: int
    customer_count: int
    revenue_share_pct: float

# --- Data Cleaning & Upload Schemas ---
class CleaningSummary(BaseModel):
    filename: str
    total_raw_rows: int
    valid_sales_rows: int
    cancellation_rows: int
    missing_customer_rows: int
    missing_description_rows: int
    duplicate_rows_removed: int
    min_date: Optional[str] = None
    max_date: Optional[str] = None
    gross_revenue: float
    refund_amount: float
    net_revenue: float
    execution_time_seconds: float
    sample_preview: List[Dict[str, Any]]

# --- Business Insights Schemas ---
class InsightCard(BaseModel):
    id: str
    category: str # "Sales", "Customer", "Product", "Operations"
    type: str # "positive", "warning", "info", "actionable"
    title: str
    metric: str
    explanation: str
    recommendation: Optional[str] = None

class BusinessInsightsResponse(BaseModel):
    generated_at: str
    dataset_period: str
    insights: List[InsightCard]
    summary_stats: Dict[str, Any]
