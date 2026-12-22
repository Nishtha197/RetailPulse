from datetime import datetime
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from ..models import Transaction, ProductSummary, CustomerSummary, DatasetMeta
from ..schemas import BusinessInsightsResponse, InsightCard

def generate_business_insights(db: Session) -> BusinessInsightsResponse:
    """
    Generate evidence-backed, calculated business insights directly from stored transactions.
    Zero hallucinated metrics.
    """
    meta = db.query(DatasetMeta).filter(DatasetMeta.is_active == True).first()
    if not meta:
        return BusinessInsightsResponse(
            generated_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
            dataset_period="No dataset active",
            insights=[
                InsightCard(
                    id="no_data",
                    category="Operations",
                    type="warning",
                    title="No Dataset Uploaded",
                    metric="0 records",
                    explanation="Please upload a CSV or XLSX dataset via Data Management to generate data-driven business insights.",
                    recommendation="Upload the UCI Online Retail dataset or load the sample data to proceed."
                )
            ],
            summary_stats={}
        )

    insights: List[InsightCard] = []

    # 1. Total Revenue & Growth / Baseline
    total_sales = db.query(func.sum(Transaction.line_total)).filter(
        Transaction.is_cancelled == False,
        Transaction.quantity > 0
    ).scalar() or 0.0

    # 2. Product Leadership Insight
    top_product = db.query(ProductSummary).order_by(ProductSummary.total_revenue.desc()).first()
    if top_product and total_sales > 0:
        prod_pct = round((top_product.total_revenue / total_sales) * 100, 2)
        insights.append(
            InsightCard(
                id="top_product",
                category="Product",
                type="positive",
                title="Hero Product Identification",
                metric=f"£{top_product.total_revenue:,.2f} ({prod_pct}% share)",
                explanation=(
                    f"'{top_product.description}' (SKU: {top_product.stock_code}) is the #1 revenue driver, "
                    f"generating £{top_product.total_revenue:,.2f} across {top_product.order_count:,} orders "
                    f"with {top_product.total_quantity:,} units sold."
                ),
                recommendation="Prioritize supplier inventory SLA and feature this item prominently on homepage merchandising."
            )
        )

    # 3. Geographic Market Concentration
    uk_revenue = db.query(func.sum(Transaction.line_total)).filter(
        Transaction.country == "United Kingdom",
        Transaction.is_cancelled == False,
        Transaction.quantity > 0
    ).scalar() or 0.0

    top_intl = db.query(
        Transaction.country,
        func.sum(Transaction.line_total).label("rev")
    ).filter(
        Transaction.country != "United Kingdom",
        Transaction.is_cancelled == False,
        Transaction.quantity > 0
    ).group_by(Transaction.country).order_by(desc("rev")).first()

    if total_sales > 0:
        uk_share = round((uk_revenue / total_sales) * 100, 1)
        intl_share = round(100.0 - uk_share, 1)
        top_intl_name = top_intl.country if top_intl else "None"
        top_intl_rev = float(top_intl.rev) if top_intl else 0.0

        insights.append(
            InsightCard(
                id="geo_concentration",
                category="Sales",
                type="info",
                title="Geographic Revenue Concentration",
                metric=f"{uk_share}% Domestic / {intl_share}% International",
                explanation=(
                    f"The United Kingdom accounts for £{uk_revenue:,.2f} ({uk_share}% of gross sales). "
                    f"The largest overseas export market is {top_intl_name} with £{top_intl_rev:,.2f}."
                ),
                recommendation=(
                    f"Explore targeted localized promotions and localized logistics partnerships in {top_intl_name} "
                    "to expand international footprint."
                )
            )
        )

    # 4. Strongest Sales Month (Seasonality)
    monthly_rev = db.query(
        Transaction.year_month,
        func.sum(Transaction.line_total).label("rev")
    ).filter(
        Transaction.is_cancelled == False,
        Transaction.quantity > 0
    ).group_by(Transaction.year_month).order_by(desc("rev")).all()

    if monthly_rev:
        peak_month = monthly_rev[0]
        avg_month_rev = sum(float(m.rev) for m in monthly_rev) / len(monthly_rev)
        peak_multiplier = round(float(peak_month.rev) / avg_month_rev, 2) if avg_month_rev > 0 else 1.0

        insights.append(
            InsightCard(
                id="peak_seasonality",
                category="Sales",
                type="positive",
                title="Peak Commercial Season",
                metric=f"{peak_month.year_month} (Peak)",
                explanation=(
                    f"{peak_month.year_month} achieved the highest monthly gross turnover at £{float(peak_month.rev):,.2f}, "
                    f"which was {peak_multiplier}x higher than the monthly baseline average (£{avg_month_rev:,.2f})."
                ),
                recommendation="Lock in warehousing staffing and buffer stock 60 days in advance of this peak calendar period."
            )
        )

    # 5. Customer Retention & Repeat Behavior
    total_customers = db.query(CustomerSummary).count()
    repeat_customers = db.query(CustomerSummary).filter(CustomerSummary.total_orders > 1).count()
    if total_customers > 0:
        repeat_rate = round((repeat_customers / total_customers) * 100, 1)
        repeat_rev = db.query(func.sum(CustomerSummary.total_spend)).filter(CustomerSummary.total_orders > 1).scalar() or 0.0
        repeat_rev_share = round((repeat_rev / total_sales) * 100, 1) if total_sales > 0 else 0.0

        insights.append(
            InsightCard(
                id="customer_retention",
                category="Customer",
                type="positive" if repeat_rate >= 30 else "warning",
                title="Repeat Customer Retention",
                metric=f"{repeat_rate}% Repeat Rate",
                explanation=(
                    f"{repeat_customers:,} of {total_customers:,} customers placed multiple orders, "
                    f"contributing £{repeat_rev:,.2f} ({repeat_rev_share}% of total spend)."
                ),
                recommendation="Deploy automated post-purchase email onboarding sequences 14 days after first purchase to drive second order."
            )
        )

    # 6. Cancellation & Returns Alert
    total_invoices = db.query(func.count(func.distinct(Transaction.invoice_no))).scalar() or 0
    cancelled_invoices = db.query(func.count(func.distinct(Transaction.invoice_no))).filter(Transaction.is_cancelled == True).scalar() or 0
    cancellation_rate = round((cancelled_invoices / total_invoices * 100), 2) if total_invoices > 0 else 0.0
    refund_amount = db.query(func.sum(func.abs(Transaction.line_total))).filter(Transaction.is_cancelled == True).scalar() or 0.0

    insights.append(
        InsightCard(
            id="cancellation_rate",
            category="Operations",
            type="warning" if cancellation_rate > 3.0 else "info",
            title="Return & Cancellation Health",
            metric=f"{cancellation_rate}% ({cancelled_invoices:,} invoices)",
            explanation=(
                f"Total returned or cancelled transactions amounted to £{refund_amount:,.2f}. "
                f"Overall cancellation rate stands at {cancellation_rate}% of all generated invoices."
            ),
            recommendation="Audit packaging quality and invoice discrepancies on top returned SKUs to reduce dispute friction."
        )
    )

    # 7. Pareto Distribution (Top 20% Customers vs Revenue)
    if total_customers >= 10:
        top_20_pct_count = max(1, int(total_customers * 0.20))
        top_20_rev = db.query(func.sum(CustomerSummary.total_spend)).order_by(CustomerSummary.total_spend.desc()).limit(top_20_pct_count).scalar() or 0.0
        pareto_share = round((top_20_rev / total_sales) * 100, 1) if total_sales > 0 else 0.0

        insights.append(
            InsightCard(
                id="pareto_analysis",
                category="Customer",
                type="actionable",
                title="Pareto 80/20 Customer Concentration",
                metric=f"Top 20% generate {pareto_share}% revenue",
                explanation=(
                    f"The top {top_20_pct_count:,} accounts (20% of customer base) generate {pareto_share}% "
                    f"of total business revenue (£{top_20_rev:,.2f})."
                ),
                recommendation="Establish dedicated VIP account management and tailored wholesale loyalty incentives for this cohort."
            )
        )

    date_str = f"{meta.min_date.strftime('%b %Y')} - {meta.max_date.strftime('%b %Y')}" if meta.min_date and meta.max_date else "Dataset"

    summary_stats = {
        "total_revenue": round(total_sales, 2),
        "total_customers": total_customers,
        "total_orders": total_invoices - cancelled_invoices,
        "cancellation_rate": cancellation_rate,
        "uk_share_pct": round(uk_revenue / total_sales * 100, 1) if total_sales > 0 else 0.0
    }

    return BusinessInsightsResponse(
        generated_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
        dataset_period=date_str,
        insights=insights,
        summary_stats=summary_stats
    )
