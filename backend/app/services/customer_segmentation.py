import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import List
from sqlalchemy.orm import Session
from ..models import CustomerSummary

def assign_segment(r: int, f: int, m: int) -> str:
    """
    Segment mapping based on RFM score components:
    - Champions: Bought recently, buy often, and spend the most (R>=4, F>=4, M>=4)
    - Loyal Customers: High frequency, consistent spenders (R>=3, F>=3)
    - Potential Loyalists: Recent buyers with good spend or rising frequency (R>=4, F>=2)
    - New Customers: Bought very recently for the first time (R>=4, F==1)
    - At Risk: Big past spenders/frequent buyers who haven't returned recently (R<=2, F>=3)
    - Hibernating: Low frequency, haven't purchased in a long time (R<=2, F<=2)
    - Promising: Average recency and frequency
    """
    if r >= 4 and f >= 4 and m >= 4:
        return "Champions"
    elif r >= 3 and f >= 3:
        return "Loyal Customers"
    elif r >= 4 and f >= 2:
        return "Potential Loyalists"
    elif r >= 4 and f == 1:
        return "New Customers"
    elif r <= 2 and f >= 3:
        return "At Risk"
    elif r <= 2 and f <= 2:
        return "Hibernating"
    else:
        return "Promising"

def calculate_rfm_and_segments(cust_df: pd.DataFrame, db: Session):
    """
    Perform RFM analysis on customers with valid IDs and persist to the CustomerSummary table.
    Uses high-speed SQLite parameterized bulk insertion for maximum performance.
    """
    if cust_df.empty:
        return

    # Reference snapshot date: 1 day after the latest purchase date in dataset
    snapshot_date = cust_df["InvoiceDate"].max() + timedelta(days=1)

    # Aggregate by customer
    rfm = cust_df.groupby("CustomerID").agg(
        country=("Country", "first"),
        first_purchase=("InvoiceDate", "min"),
        last_purchase=("InvoiceDate", "max"),
        frequency=("InvoiceNo", "nunique"),
        monetary=("line_total", "sum"),
        total_quantity=("Quantity", "sum")
    ).reset_index()

    rfm["recency"] = (snapshot_date - rfm["last_purchase"]).dt.days
    rfm["monetary"] = rfm["monetary"].round(2)

    # Quintile calculation using rank to prevent bin edge overlap errors
    # Recency: lower days = higher score (5 is best)
    rfm["r_score"] = pd.qcut(
        rfm["recency"].rank(method="first", ascending=False),
        q=5,
        labels=[1, 2, 3, 4, 5]
    ).astype(int)

    # Frequency: higher count = higher score (5 is best)
    rfm["f_score"] = pd.qcut(
        rfm["frequency"].rank(method="first", ascending=True),
        q=5,
        labels=[1, 2, 3, 4, 5]
    ).astype(int)

    # Monetary: higher spend = higher score (5 is best)
    rfm["m_score"] = pd.qcut(
        rfm["monetary"].rank(method="first", ascending=True),
        q=5,
        labels=[1, 2, 3, 4, 5]
    ).astype(int)

    rfm["rfm_score"] = rfm["r_score"].astype(str) + rfm["f_score"].astype(str) + rfm["m_score"].astype(str)

    rfm["segment"] = rfm.apply(
        lambda row: assign_segment(row["r_score"], row["f_score"], row["m_score"]),
        axis=1
    )

    first_purchase_strs = rfm["first_purchase"].dt.strftime("%Y-%m-%d %H:%M:%S")
    last_purchase_strs = rfm["last_purchase"].dt.strftime("%Y-%m-%d %H:%M:%S")

    tuples = list(zip(
        rfm["CustomerID"].astype(str),
        rfm["country"].astype(str),
        first_purchase_strs,
        last_purchase_strs,
        rfm["frequency"].astype(int),
        rfm["monetary"].astype(float),
        rfm["total_quantity"].astype(int),
        rfm["recency"].astype(int),
        rfm["frequency"].astype(int),
        rfm["monetary"].astype(float),
        rfm["r_score"].astype(int),
        rfm["f_score"].astype(int),
        rfm["m_score"].astype(int),
        rfm["rfm_score"].astype(str),
        rfm["segment"].astype(str)
    ))

    raw_conn = db.connection().connection
    cursor = raw_conn.cursor()
    cursor.executemany("""
        INSERT INTO customers (
            customer_id, country, first_purchase, last_purchase, total_orders,
            total_spend, total_quantity, recency_days, frequency, monetary,
            r_score, f_score, m_score, rfm_score, segment
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, tuples)
    raw_conn.commit()
