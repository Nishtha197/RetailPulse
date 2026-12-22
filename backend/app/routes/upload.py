import os
import shutil
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import DatasetMeta, Transaction, ProductSummary, CustomerSummary
from ..services.data_cleaning import clean_and_process_dataset
from ..sample_data.create_uci_sample import generate_sample_uci_csv

router = APIRouter(prefix="/api/upload", tags=["Data Management"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/file")
async def upload_dataset_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload a CSV or XLSX file conforming to the UCI Online Retail dataset format.
    Validates structure, cleans anomalies, handles missing values, and stores clean data.
    """
    filename = file.filename or "dataset.csv"
    ext = os.path.splitext(filename)[1].lower()
    if ext not in [".csv", ".xlsx", ".xls"]:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file extension '{ext}'. Only CSV and Excel (.xlsx, .xls) files are supported."
        )

    file_path = os.path.join(UPLOAD_DIR, filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        report = clean_and_process_dataset(file_path, filename, db)
        return {
            "success": True,
            "message": "Dataset successfully ingested and processed.",
            "report": report
        }
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Data processing failed: {str(e)}")

@router.post("/load-sample")
def load_sample_dataset(db: Session = Depends(get_db)):
    """
    1-Click loader: Generates and imports an authentic UCI Online Retail dataset
    containing 10,000+ realistic UK/European transactions spanning a full calendar year.
    Enables instant evaluation of all analytics, charts, and RFM segments.
    """
    sample_file_path = os.path.join(UPLOAD_DIR, "online_retail_uci_sample.csv")
    generate_sample_uci_csv(sample_file_path, num_rows=12000)

    report = clean_and_process_dataset(sample_file_path, "online_retail_uci_sample.csv", db)
    return {
        "success": True,
        "message": "Sample UCI Online Retail dataset loaded and processed successfully.",
        "report": report
    }

@router.get("/report")
def get_current_report(db: Session = Depends(get_db)):
    """Retrieve the latest ingestion audit report and data cleaning metadata."""
    meta = db.query(DatasetMeta).filter(DatasetMeta.is_active == True).first()
    if not meta:
        return {"is_loaded": False, "message": "No dataset currently active."}

    return {
        "is_loaded": True,
        "filename": meta.filename,
        "upload_date": meta.upload_date.strftime("%Y-%m-%d %H:%M UTC") if meta.upload_date else None,
        "total_raw_rows": meta.total_raw_rows,
        "valid_sales_rows": meta.valid_sales_rows,
        "cancellation_rows": meta.cancellation_rows,
        "missing_customer_rows": meta.missing_customer_rows,
        "duplicate_rows_removed": meta.duplicate_rows,
        "gross_revenue": meta.total_gross_revenue,
        "net_revenue": meta.total_net_revenue,
        "date_range": f"{meta.min_date.strftime('%Y-%m-%d')} to {meta.max_date.strftime('%Y-%m-%d')}" if meta.min_date and meta.max_date else "N/A",
        "status": meta.status
    }

@router.delete("/reset")
def reset_dataset(db: Session = Depends(get_db)):
    """Clear all stored transactions, dimensions, and metadata for a fresh upload."""
    db.query(Transaction).delete()
    db.query(ProductSummary).delete()
    db.query(CustomerSummary).delete()
    db.query(DatasetMeta).delete()
    db.commit()
    return {"success": True, "message": "Database successfully cleared. Ready for fresh dataset upload."}
