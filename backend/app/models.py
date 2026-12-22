from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, Index
from .database import Base

class DatasetMeta(Base):
    __tablename__ = "dataset_metadata"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    upload_date = Column(DateTime, default=datetime.utcnow)
    total_raw_rows = Column(Integer, default=0)
    valid_sales_rows = Column(Integer, default=0)
    cancellation_rows = Column(Integer, default=0)
    missing_customer_rows = Column(Integer, default=0)
    duplicate_rows = Column(Integer, default=0)
    total_gross_revenue = Column(Float, default=0.0)
    total_net_revenue = Column(Float, default=0.0)
    min_date = Column(DateTime, nullable=True)
    max_date = Column(DateTime, nullable=True)
    status = Column(String(50), default="processed") # "processing", "processed", "failed"
    is_active = Column(Boolean, default=True)


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    invoice_no = Column(String(50), nullable=False, index=True)
    stock_code = Column(String(50), nullable=False, index=True)
    description = Column(String(255), nullable=True, index=True)
    quantity = Column(Integer, nullable=False)
    invoice_date = Column(DateTime, nullable=False, index=True)
    unit_price = Column(Float, nullable=False)
    customer_id = Column(String(50), nullable=True, index=True)
    country = Column(String(100), nullable=False, index=True)
    line_total = Column(Float, nullable=False)
    is_cancelled = Column(Boolean, default=False, index=True)
    is_return = Column(Boolean, default=False, index=True)
    year_month = Column(String(7), nullable=False, index=True) # e.g. '2011-01'
    date_only = Column(String(10), nullable=False, index=True)  # e.g. '2011-01-15'

    __table_args__ = (
        Index("idx_tx_date_sales", "invoice_date", "is_cancelled"),
        Index("idx_tx_country_sales", "country", "is_cancelled"),
        Index("idx_tx_customer", "customer_id", "is_cancelled"),
    )


class ProductSummary(Base):
    __tablename__ = "products"

    stock_code = Column(String(50), primary_key=True, index=True)
    description = Column(String(255), nullable=True)
    total_quantity = Column(Integer, default=0)
    total_revenue = Column(Float, default=0.0)
    order_count = Column(Integer, default=0)
    return_count = Column(Integer, default=0)
    avg_unit_price = Column(Float, default=0.0)


class CustomerSummary(Base):
    __tablename__ = "customers"

    customer_id = Column(String(50), primary_key=True, index=True)
    country = Column(String(100), nullable=False)
    first_purchase = Column(DateTime, nullable=True)
    last_purchase = Column(DateTime, nullable=True)
    total_orders = Column(Integer, default=0)
    total_spend = Column(Float, default=0.0)
    total_quantity = Column(Integer, default=0)
    recency_days = Column(Integer, default=0)
    frequency = Column(Integer, default=0)
    monetary = Column(Float, default=0.0)
    r_score = Column(Integer, default=1)
    f_score = Column(Integer, default=1)
    m_score = Column(Integer, default=1)
    rfm_score = Column(String(10), default="111")
    segment = Column(String(50), default="New Customers", index=True)
