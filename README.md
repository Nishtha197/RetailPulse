# 📊 RetailPulse – E-commerce Intelligence & Analytics Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.162.5-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Pandas](https://img.shields.io/badge/Pandas-3.1-150458.svg?style=flat&logo=pandas&logoColor=white)](https://pandas.pydata.org)
[![SQLite](https://img.shields.io/badge/SQLite-WAL_Mode-003B57.svg?style=flat&logo=sqlite&logoColor=white)](https://sqlite.org)
[![License](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

**RetailPulse** is a full-stack e-commerce business intelligence and customer analytics web application designed for modern digital retail teams. Built upon the internationally benchmarked **UCI Online Retail dataset**, RetailPulse combines an automated Pandas ETL data-cleaning pipeline, an index-optimized SQLite persistence layer, and a dark-themed React + TypeScript executive dashboard.

---

## 📑 Table of Contents
1. [Executive Summary & Problem Statement](#1-executive-summary--problem-statement)
2. [Platform Architecture](#2-platform-architecture)
3. [UI/UX Design & Aesthetic Principles](#3-uiux-design--aesthetic-principles)
4. [Technology Stack](#4-technology-stack)
5. [Core Functional Modules](#5-core-functional-modules)
6. [Data Cleaning & ETL Pipeline](#6-data-cleaning--etl-pipeline)
7. [Customer RFM Segmentation Methodology](#7-customer-rfm-segmentation-methodology)
8. [Evidence-Based Business Insights Engine](#8-evidence-based-business-insights-engine)
9. [Analytical SQL Queries Reference](#9-analytical-sql-queries-reference)
10. [REST API Documentation](#10-rest-api-documentation)
11. [Installation & Quick Start Guide](#11-installation--quick-start-guide)
12. [Dataset Attribution](#12-dataset-attribution)

---

## 1. Executive Summary & Problem Statement

### The Problem
E-commerce businesses process thousands of transactions daily. However, raw transaction exports from ERPs or platforms (Shopify, Magento, SAP) suffer from:
- **Order cancellations & refunds** skewing gross revenue calculations.
- **Missing customer identifiers** resulting in corrupted customer retention metrics.
- **Duplicate rows and anomalous non-product records** (such as bank fees or bad debt write-offs).
- **Static, disconnected dashboards** with fabricated or hardcoded demonstration numbers.

### The Solution: RetailPulse
RetailPulse ingests raw transactional spreadsheets (`.csv` or `.xlsx`), sanitizes dirty records through a deterministic Pandas data cleaning engine, persists transactional history into an indexed relational schema, and computes accurate, mathematically grounded commercial analytics including:
- Period-over-period **Financial KPIs** (Gross Revenue, Net Recognized Revenue, Returns, AOV).
- **Time-series revenue trends** with interactive daily, weekly, and monthly aggregations.
- **RFM Customer Segmentation** (Quintile scoring: Champions, Loyal Customers, Potential Loyalists, At Risk, etc.).
- **Item-level SKU analytics** (Units sold, order frequencies, return counts, revenue rankings).
- **Invoice line-item audit** with deep-dive inspection modals.
- **Evidence-backed business insights** with zero fabricated numbers.

---

## 2. Platform Architecture

```
RetailPulse Platform Architecture
─────────────────────────────────────────────────────────────────────────────
[Client Layer]          React 19 (TypeScript) + Vite + Recharts + Framer Motion
                             │  HTTP / JSON (Vite Proxy: /api -> :8000)
                             ▼
[API Gateway]           FastAPI REST API (CORS, Pydantic v2 validation)
                             │
     ┌───────────────────────┼────────────────────────┐
     ▼                       ▼                        ▼
[ETL Pipeline]        [Analytics Service]       [Insights Engine]
Pandas 3.x / NumPy    Fast aggregations         Evidence-based commercial
Deduplication         KPIs, trends, cohorts     rules (Pareto, Peak seasonality,
Cancellations split   RFM quintile scoring      Retention, Geographic share)
     │                       │                        │
     └───────────────────────┼────────────────────────┘
                             ▼
[Database Layer]        SQLAlchemy 2.0 ORM
                        SQLite 3 with Write-Ahead Logging (WAL Mode)
                        Indexed tables: transactions, products, customers, meta
─────────────────────────────────────────────────────────────────────────────
```

---

## 3. UI/UX Design & Aesthetic Principles

RetailPulse adopts an executive dark aesthetic engineered specifically for high-density business intelligence.

### Strict Color Palette
| Token | Hex Value | Semantic Usage |
|---|---|---|
| **Main Background** | `#111315` | Core canvas, eliminating visual eye strain |
| **Sidebar Background** | `#151819` | Fixed navigation container |
| **Card Background** | `#1B1F20` | Primary KPI and chart surfaces |
| **Elevated Card** | `#222827` | Popovers, modals, and highlighted panels |
| **Primary Accent** | `#10B981` | Emerald positive indicators, primary revenue charts |
| **Secondary Accent** | `#A3B18A` | Sage muted accents, secondary trends |
| **Highlight** | `#E5A84B` | Warm Amber badges, VIP customer indicators |
| **Primary Text** | `#E8EAE6` | Headings, large KPI numbers, active links |
| **Secondary Text** | `#929B95` | Subtitles, labels, tabular metadata |
| **Borders** | `rgba(255,255,255,0.08)` | Subtle structural divider borders |

*Purple, violet, bright white backgrounds, and generic blue SaaS templates are strictly excluded.*

### Typography
- **Headings & Numbers**: `Manrope` (High legibility, bold modern tabular numerals).
- **Interface & Prose**: `Inter` (Standard clean sans-serif typography).

---

## 4. Technology Stack

### Frontend
- **React 19** with **TypeScript** for rock-solid type safety.
- **Vite** for sub-second hot module reloading and optimized production bundles.
- **Tailwind CSS v4** for modular utility styling and dark theme variables.
- **Recharts** for interactive Area, Bar, and Donut visualizations.
- **Framer Motion** for subtle floating card elevation and micro-interactions.
- **Lucide React** for consistent system iconography.

### Backend
- **Python 3.12** runtime.
- **FastAPI** for high-performance, asynchronous REST API endpoints with auto-generated Swagger documentation (`/docs`).
- **Pandas 3.x** and **NumPy** for vector operations, missing value imputation, and RFM calculations.
- **SQLAlchemy 2.0** ORM for structured database interactions.
- **SQLite 3** operating in **WAL (Write-Ahead Logging) mode** for concurrent reads and writes.
- **Pydantic v2** for strict request/response data contracts.

---

## 5. Core Functional Modules

### A. Overview Dashboard
- **4 Floating KPI Cards**: Total Revenue, Total Orders, Total Customers, and Average Order Value (AOV) with period comparison deltas.
- **Interactive Revenue Trajectory Chart**: Switch seamlessly between Daily, Weekly, and Monthly aggregations.
- **Customer Segmentation Donut**: Visual RFM cohort breakdown.
- **Top 5 Hero Products**: Immediate visibility into catalog turnover.
- **Recent Invoices Stream**: Live ledger of recent completed and cancelled transactions.

### B. Sales Analytics
- Time-series gross and net revenue tracking.
- Month-over-month (MoM) revenue comparison table with % growth indicators.
- Geographic breakdown of top overseas and domestic markets.
- Summary cards distinguishing Gross Sales, Returns, and Net Recognized Revenue.

### C. Product Analytics
- Top-selling SKUs by net revenue and physical unit volume.
- Lowest-performing items identification.
- Full searchable and sortable catalog explorer table with SKU inspection modal showing recent purchases.

### D. Customer Intelligence & RFM
- Macro customer indicators: Unique buyer count, Repeat customer rate %, and Average Customer Lifetime Value (CLV).
- Interactive RFM cohort cards with 1-click table filtering.
- Customer 360 profile modal displaying lifetime transactions, recency days, and itemized invoice history.

### E. Order Analytics
- Total invoice volume, cancellation rate %, and average basket depth.
- Order volume trends comparing completed orders vs cancellations.
- Status filtering: Completed, Cancelled, or All.
- Itemized invoice modal displaying individual line items, unit prices, and quantities.

### F. Data Management
- Drag-and-drop file uploader supporting `.csv`, `.xlsx`, and `.xls`.
- **1-Click 10,000 Row Sample Loader** for instant platform evaluation.
- Detailed ingestion audit report (raw rows, valid sales, cancellations, missing CustomerIDs, duplicates removed, processing duration).
- Sample records table preview.
- Database reset functionality.

### G. Business Insights Engine
- Algorithmic, evidence-based business insights derived from transactions.
- Zero hallucinated figures; provides concrete strategic recommendations for inventory, customer retention, and logistics.

### H. Platform Settings
- Architecture status and connectivity health checks.
- Formal academic attribution and citation of the UCI Online Retail dataset.
- Database engine and technology stack breakdown.

---

## 6. Data Cleaning & ETL Pipeline

The data cleaning pipeline in `backend/app/services/data_cleaning.py` adheres to strict data integrity principles:

1. **Flexible Header Normalization**: Automatically maps variations (e.g., `InvoiceNo`, `Invoice Number`, `Customer ID`) to standard internal schemas.
2. **Missing Customer ID Imputation**: Anonymous retail purchases are preserved for gross transaction revenue calculations, with `customer_id` flagged as `None`. For customer-level RFM metrics, only verified non-null customer accounts are evaluated.
3. **Missing Product Descriptions**: Imputed with `"UNKNOWN PRODUCT"` rather than corrupting invoice totals.
4. **Cancellations & Returns Logic**: 
   - An invoice is classified as cancelled if `InvoiceNo` starts with `'C'`/`'c'` or if `Quantity < 0`.
   - Line totals are computed as: $\text{LineTotal} = \text{Quantity} \times \text{UnitPrice}$.
   - **Gross Sales**: $\sum \text{LineTotal}$ where $\text{Quantity} > 0$ and $\text{is\_cancelled} = \text{False}$.
   - **Refunds / Returns**: $\sum |\text{LineTotal}|$ where $\text{Quantity} < 0$ or $\text{is\_cancelled} = \text{True}$.
   - **Net Recognized Revenue**: $\text{Gross Sales} - \text{Refunds}$.
5. **Duplicate Record Detection**: Exact duplicates across key columns are isolated and dropped, logging exact duplicate counts in the audit report.
6. **Zero Profit Fabrication**: Because the UCI dataset does not report wholesale cost of goods sold (COGS), RetailPulse **does not fabricate fictional profit margins**, presenting authentic revenue metrics instead.

---

## 7. Customer RFM Segmentation Methodology

Customer segmentation is calculated using the established **Recency, Frequency, Monetary (RFM)** model:
- **Reference Snapshot Date**: Latest date in dataset $+ 1 \text{ day}$.
- **Recency ($R$)**: Days elapsed since customer's most recent valid purchase.
- **Frequency ($F$)**: Count of distinct completed invoices.
- **Monetary ($M$)**: Total historical net spend.

Quintile scores (1 to 5) are computed using ranked quantiles to gracefully handle distribution ties:
- **R Score**: 5 (most recent) down to 1 (least recent).
- **F Score**: 1 (least frequent) up to 5 (most frequent).
- **M Score**: 1 (lowest spend) up to 5 (highest spend).

### Segment Mapping Matrix
| Segment | Scoring Criteria | Behavioral Profile | Strategic Action |
|---|---|---|---|
| **Champions** | $R \ge 4, F \ge 4, M \ge 4$ | Bought recently, buy often, spend the most | VIP perks, early product access |
| **Loyal Customers** | $R \ge 3, F \ge 3, M \ge 3$ | Consistent repeat buyers with strong basket sizes | Loyalty rewards, upselling |
| **Potential Loyalists** | $R \ge 4, F \ge 2$ | Recent buyers with growing order frequency | Membership incentives |
| **New Customers** | $R \ge 4, F = 1$ | First-time purchase completed recently | Automated onboarding sequence |
| **At Risk** | $R \le 2, F \ge 3$ | Frequent past buyers who have not returned | Win-back discount campaigns |
| **Hibernating** | $R \le 2, F \le 2$ | Low frequency and long elapsed absence | Re-engagement or list sunsetting |
| **Promising** | Default / Other | Average recency and baseline basket values | General promotional campaigns |

---

## 8. Evidence-Based Business Insights Engine

The insights engine (`backend/app/services/insights_engine.py`) generates real, calculated insights:
- **Hero Product Identification**: Identifies the #1 SKU by revenue and calculates its exact share of total catalog turnover.
- **Geographic Concentration**: Computes the domestic (UK) vs. overseas revenue split and identifies the top foreign market.
- **Peak Commercial Season**: Computes the highest-grossing month and its multiplier over the baseline monthly average.
- **Repeat Customer Retention**: Analyzes the percentage of customers with $>1$ order and their aggregate revenue contribution.
- **Return & Cancellation Health**: Monitors the proportion of cancelled invoices and flags cancellation spikes.
- **Pareto 80/20 Distribution**: Measures the exact percentage of total revenue produced by the top 20% of customers.

---

## 9. Analytical SQL Queries Reference

All core business questions are grounded in documented ANSI SQL queries located in `backend/sql/analytical_queries.sql`:

```sql
-- Monthly Revenue and Average Order Value (AOV)
SELECT 
    year_month AS sales_month,
    ROUND(SUM(line_total), 2) AS gross_revenue,
    COUNT(DISTINCT invoice_no) AS total_orders,
    SUM(quantity) AS units_sold,
    ROUND(SUM(line_total) / COUNT(DISTINCT invoice_no), 2) AS average_order_value
FROM transactions
WHERE is_cancelled = 0 AND quantity > 0
GROUP BY year_month
ORDER BY year_month ASC;

-- Top 10 Best-Selling Products by Revenue
SELECT 
    stock_code,
    description,
    SUM(quantity) AS total_units_sold,
    COUNT(DISTINCT invoice_no) AS distinct_orders,
    ROUND(SUM(line_total), 2) AS total_revenue
FROM transactions
WHERE is_cancelled = 0 AND quantity > 0
GROUP BY stock_code, description
ORDER BY total_revenue DESC
LIMIT 10;
```

---

## 10. REST API Documentation

FastAPI provides interactive Swagger documentation accessible at `http://127.0.0.1:8000/docs`.

### Core Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | System health check and service status |
| `GET` | `/api/dashboard/status` | Dataset ingestion status and record counts |
| `GET` | `/api/dashboard/kpis` | 4 main KPI cards with period comparison deltas |
| `GET` | `/api/dashboard/overview` | Optimized composite endpoint for initial dashboard render |
| `GET` | `/api/sales/trends` | Time-series trends (daily, weekly, monthly) |
| `GET` | `/api/sales/country-revenue` | Country-level revenue and international share |
| `GET` | `/api/sales/monthly-comparison`| Month-over-month revenue growth comparison |
| `GET` | `/api/products` | Top-selling items by revenue and quantity |
| `GET` | `/api/products/list` | Paginated catalog table with search and sorting |
| `GET` | `/api/products/{stock_code}` | Detailed SKU telemetry and recent transactions |
| `GET` | `/api/customers` | Customer metrics, repeat rates, and RFM segment summary |
| `GET` | `/api/customers/list` | Paginated customer table with segment filter |
| `GET` | `/api/customers/{customer_id}`| Customer 360 profile and purchase history |
| `GET` | `/api/orders` | Macro order analytics and volume trends |
| `GET` | `/api/orders/list` | Paginated invoice table with status filter |
| `GET` | `/api/orders/{invoice_no}` | Itemized invoice line items and prices |
| `GET` | `/api/insights` | Evidence-based commercial insights |
| `POST` | `/api/upload/file` | Ingest CSV or XLSX dataset file |
| `POST` | `/api/upload/load-sample` | 1-Click loader for 10,000 row UCI sample dataset |
| `GET` | `/api/upload/report` | Latest data cleaning audit report |
| `DELETE`| `/api/upload/reset` | Clear database for fresh ingestion |

---

## 11. Installation & Quick Start Guide

### Prerequisites
- **Python 3.12+** installed on Windows.
- **Node.js v18+** and **npm** installed.

### Option 1: One-Click Startup (Recommended for Windows)
Simply double-click the included batch launcher:
```bat
start_retailpulse.bat
```
This automatically boots the FastAPI backend on port 8000, starts the Vite frontend on port 5173, and launches your default browser at `http://localhost:5173`.

---

### Option 2: Manual Terminal Startup

#### 1. Backend Setup
```powershell
# Navigate to the backend directory
cd backend

# Create and activate Python virtual environment
py -3.12 -m venv venv
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI development server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now live at: `http://127.0.0.1:8000` (API Docs: `http://127.0.0.1:8000/docs`).

#### 2. Frontend Setup
In a second terminal window:
```powershell
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
The frontend application is now live at: `http://localhost:5173`.

#### 3. Load Sample Data or Ingest Dataset
- Open `http://localhost:5173` in your browser.
- If no dataset is active, click the **"Load 10k Sample UCI Dataset"** button on the Overview page or in the Top Navigation.
- Alternatively, navigate to **Data Management** and upload your own `.csv` or `.xlsx` file.

---

## 12. Dataset Attribution

RetailPulse utilizes the **Online Retail** dataset made publicly available by the **UCI Machine Learning Repository**:
- **Dataset Link**: [UCI Online Retail Dataset](https://archive.ics.uci.edu/dataset/352/online+retail)
- **Original Research Citation**:
  > Daqing Chen, Sai Liang Sain, and Kun Guo, *"Data mining for the online retail industry: A case study of RFM model-based customer segmentation using data mining"*, Journal of Database Marketing and Customer Strategy Management, Vol. 19, No. 3, pp. 197-208, 2012.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
