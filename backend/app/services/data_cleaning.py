import time
import os
import gc
import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from ..models import Transaction, ProductSummary, CustomerSummary, DatasetMeta
from .customer_segmentation import calculate_rfm_and_segments

def normalize_column_names(df: pd.DataFrame) -> pd.DataFrame:
    """Map flexible column headers to standard schema names."""
    rename_map = {}
    for col in df.columns:
        clean = col.strip().lower().replace("_", "").replace(" ", "")
        if clean in ["invoiceno", "invoice", "invoicenumber"]:
            rename_map[col] = "InvoiceNo"
        elif clean in ["stockcode", "itemcode", "productcode", "sku"]:
            rename_map[col] = "StockCode"
        elif clean in ["description", "productname", "itemdescription"]:
            rename_map[col] = "Description"
        elif clean in ["quantity", "qty"]:
            rename_map[col] = "Quantity"
        elif clean in ["invoicedate", "date", "invoicetime"]:
            rename_map[col] = "InvoiceDate"
        elif clean in ["unitprice", "price", "unitcost"]:
            rename_map[col] = "UnitPrice"
        elif clean in ["customerid", "customerno", "customer"]:
            rename_map[col] = "CustomerID"
        elif clean in ["country", "region", "nation"]:
            rename_map[col] = "Country"
            
    df = df.rename(columns=rename_map)
    required = ["InvoiceNo", "StockCode", "Quantity", "InvoiceDate", "UnitPrice"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing)}")
    
    if "Country" not in df.columns:
        df["Country"] = "Unspecified"
    if "Description" not in df.columns:
        df["Description"] = "UNKNOWN PRODUCT"
    if "CustomerID" not in df.columns:
        df["CustomerID"] = None
        
    return df

def clean_and_process_dataset(file_path: str, filename: str, db: Session) -> Dict[str, Any]:
    """
    Ingest, clean, validate, and store the UCI Online Retail dataset into SQLite.
    Optimized for large files (up to 500k+ rows) with vectorization, zero unnecessary memory copies,
    and high-throughput SQLite batch insertion.
    """
    start_time = time.time()
    
    # 1. Read File Efficiently
    if filename.lower().endswith((".xlsx", ".xls")):
        # openpyxl with explicit types
        df = pd.read_excel(file_path, engine="openpyxl")
    else:
        try:
            df = pd.read_csv(file_path, encoding="utf-8", low_memory=False)
        except UnicodeDecodeError:
            df = pd.read_csv(file_path, encoding="ISO-8859-1", low_memory=False)

    total_raw_rows = len(df)
    df = normalize_column_names(df)

    # 2. Vectorized Deduplication
    dedup_cols = ["InvoiceNo", "StockCode", "Quantity", "InvoiceDate", "UnitPrice"]
    if "CustomerID" in df.columns:
        dedup_cols.append("CustomerID")
    duplicates_count = int(df.duplicated(subset=dedup_cols).sum())
    if duplicates_count > 0:
        df = df.drop_duplicates(subset=dedup_cols)

    # 3. Missing Value Profiling & Handling
    missing_customer_count = int(df["CustomerID"].isna().sum())
    missing_desc_count = int(df["Description"].isna().sum())

    # Fast CustomerID formatting: e.g. 17850.0 -> '17850', NaN -> None
    def clean_cust_id(val):
        if pd.isna(val):
            return None
        val_str = str(val).strip()
        if not val_str or val_str.lower() in ("nan", "none"):
            return None
        if val_str.endswith(".0"):
            val_str = val_str[:-2]
        return val_str

    df["CustomerID"] = df["CustomerID"].apply(clean_cust_id)
    df["Description"] = df["Description"].fillna("UNKNOWN PRODUCT").astype(str).str.strip()
    df["Country"] = df["Country"].fillna("Unspecified").astype(str).str.strip()
    df["StockCode"] = df["StockCode"].astype(str).str.strip()
    df["InvoiceNo"] = df["InvoiceNo"].astype(str).str.strip()

    # 4. Numeric and Date Parsing
    df["UnitPrice"] = pd.to_numeric(df["UnitPrice"], errors="coerce").fillna(0.0)
    df["Quantity"] = pd.to_numeric(df["Quantity"], errors="coerce").fillna(0).astype(int)

    # Filter out invalid records with negative price (system corrections like bad debt)
    df = df[df["UnitPrice"] >= 0]

    # Date parsing
    df["InvoiceDate"] = pd.to_datetime(df["InvoiceDate"], errors="coerce")
    df = df.dropna(subset=["InvoiceDate"])

    # 5. Cancellations, Returns & Revenue Logic
    df["is_cancelled"] = df["InvoiceNo"].str.upper().str.startswith("C") | (df["Quantity"] < 0)
    df["is_return"] = df["Quantity"] < 0
    df["line_total"] = (df["Quantity"] * df["UnitPrice"]).round(2)
    
    df["year_month"] = df["InvoiceDate"].dt.strftime("%Y-%m")
    df["date_only"] = df["InvoiceDate"].dt.strftime("%Y-%m-%d")
    df["date_str"] = df["InvoiceDate"].dt.strftime("%Y-%m-%d %H:%M:%S")

    # Use boolean masks instead of duplicating entire dataframes
    valid_mask = (df["Quantity"] > 0) & (~df["is_cancelled"])
    cancel_mask = df["is_cancelled"]

    valid_sales_rows = int(valid_mask.sum())
    cancellation_rows = int(cancel_mask.sum())

    gross_revenue = float(df.loc[valid_mask, "line_total"].sum()) if valid_sales_rows > 0 else 0.0
    refund_amount = float(abs(df.loc[cancel_mask, "line_total"].sum())) if cancellation_rows > 0 else 0.0
    net_revenue = round(gross_revenue - refund_amount, 2)

    min_date = df["InvoiceDate"].min().to_pydatetime() if not df.empty else None
    max_date = df["InvoiceDate"].max().to_pydatetime() if not df.empty else None

    # 6. Database Storage - High Performance Bulk Insertion
    # Deactivate previous metadata & wipe previous tables
    db.query(DatasetMeta).update({DatasetMeta.is_active: False})
    db.query(Transaction).delete()
    db.query(ProductSummary).delete()
    db.query(CustomerSummary).delete()
    db.commit()

    meta = DatasetMeta(
        filename=filename,
        upload_date=datetime.utcnow(),
        total_raw_rows=total_raw_rows,
        valid_sales_rows=valid_sales_rows,
        cancellation_rows=cancellation_rows,
        missing_customer_rows=missing_customer_count,
        duplicate_rows=duplicates_count,
        total_gross_revenue=round(gross_revenue, 2),
        total_net_revenue=round(net_revenue, 2),
        min_date=min_date,
        max_date=max_date,
        status="processed",
        is_active=True
    )
    db.add(meta)
    db.commit()

    # Direct high-throughput SQLite insertion via cursor.executemany
    raw_conn = db.connection().connection
    cursor = raw_conn.cursor()
    cursor.execute("PRAGMA synchronous = OFF")

    # Vectorized tuple creation
    tx_tuples = list(zip(
        df["InvoiceNo"].astype(str),
        df["StockCode"].astype(str),
        df["Description"].astype(str),
        df["Quantity"].astype(int),
        df["date_str"],
        df["UnitPrice"].astype(float),
        df["CustomerID"].values,
        df["Country"].astype(str),
        df["line_total"].astype(float),
        df["is_cancelled"].astype(int),
        df["is_return"].astype(int),
        df["year_month"].astype(str),
        df["date_only"].astype(str)
    ))

    # Insert in 50,000 row chunks
    chunk_size = 50000
    for i in range(0, len(tx_tuples), chunk_size):
        cursor.executemany("""
            INSERT INTO transactions (
                invoice_no, stock_code, description, quantity, invoice_date,
                unit_price, customer_id, country, line_total, is_cancelled,
                is_return, year_month, date_only
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, tx_tuples[i:i + chunk_size])
        raw_conn.commit()

    del tx_tuples
    gc.collect()

    # 7. Product Summaries Pre-aggregation
    if valid_sales_rows > 0:
        valid_subset = df[valid_mask]
        prod_agg = valid_subset.groupby("StockCode").agg(
            description=("Description", "first"),
            total_quantity=("Quantity", "sum"),
            total_revenue=("line_total", "sum"),
            order_count=("InvoiceNo", "nunique"),
            avg_unit_price=("UnitPrice", "mean")
        ).reset_index()

        ret_counts = df[cancel_mask].groupby("StockCode")["Quantity"].count().to_dict() if cancellation_rows > 0 else {}

        prod_tuples = []
        for _, p in prod_agg.iterrows():
            scode = str(p["StockCode"])
            prod_tuples.append((
                scode,
                str(p["description"]),
                int(p["total_quantity"]),
                round(float(p["total_revenue"]), 2),
                int(p["order_count"]),
                int(ret_counts.get(scode, 0)),
                round(float(p["avg_unit_price"]), 2)
            ))

        cursor.executemany("""
            INSERT INTO products (
                stock_code, description, total_quantity, total_revenue,
                order_count, return_count, avg_unit_price
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """, prod_tuples)
        raw_conn.commit()
        del prod_tuples, prod_agg
        gc.collect()

    # 8. Customer RFM and CustomerSummary computation
    valid_customers = df[valid_mask & df["CustomerID"].notna() & (df["CustomerID"] != "")]
    if not valid_customers.empty:
        calculate_rfm_and_segments(valid_customers, db)

    # Restore standard pragma
    cursor.execute("PRAGMA synchronous = NORMAL")
    raw_conn.commit()

    exec_time = round(time.time() - start_time, 2)

    sample_preview = []
    for _, row in df.head(10).iterrows():
        sample_preview.append({
            "InvoiceNo": row["InvoiceNo"],
            "StockCode": row["StockCode"],
            "Description": row["Description"],
            "Quantity": row["Quantity"],
            "InvoiceDate": row["date_str"],
            "UnitPrice": float(row["UnitPrice"]),
            "CustomerID": row["CustomerID"],
            "Country": row["Country"],
            "LineTotal": float(row["line_total"]),
            "IsCancelled": bool(row["is_cancelled"])
        })

    del df
    gc.collect()

    return {
        "filename": filename,
        "total_raw_rows": total_raw_rows,
        "valid_sales_rows": valid_sales_rows,
        "cancellation_rows": cancellation_rows,
        "missing_customer_rows": missing_customer_count,
        "missing_description_rows": missing_desc_count,
        "duplicate_rows_removed": duplicates_count,
        "min_date": min_date.strftime("%Y-%m-%d") if min_date else None,
        "max_date": max_date.strftime("%Y-%m-%d") if max_date else None,
        "gross_revenue": round(gross_revenue, 2),
        "refund_amount": round(refund_amount, 2),
        "net_revenue": round(net_revenue, 2),
        "execution_time_seconds": exec_time,
        "sample_preview": sample_preview
    }
