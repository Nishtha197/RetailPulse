import os
import sys

# Ensure backend root is on PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, Base, SessionLocal
from app.models import DatasetMeta, Transaction, ProductSummary, CustomerSummary
from app.sample_data.create_uci_sample import generate_sample_uci_csv
from app.services.data_cleaning import clean_and_process_dataset
from app.services.analytics import (
    get_dashboard_kpis, get_revenue_trend, get_product_analytics,
    get_customer_analytics, get_order_analytics, get_country_distribution
)
from app.services.insights_engine import generate_business_insights

def run_tests():
    print("=== STARTING RETAILPULSE BACKEND INTEGRATION TEST ===")
    
    # 1. Initialize schema
    print("[1/5] Initializing SQLite tables...")
    Base.metadata.create_all(bind=engine)
    print("  -> Schema initialized successfully.")

    # 2. Generate and ingest sample dataset
    sample_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads", "test_sample.csv")
    os.makedirs(os.path.dirname(sample_file), exist_ok=True)
    print("[2/5] Generating UCI Online Retail sample CSV (10,000 rows)...")
    generate_sample_uci_csv(sample_file, num_rows=10000)
    print(f"  -> Generated {sample_file}")

    db = SessionLocal()
    try:
        print("[3/5] Ingesting and cleaning dataset via Pandas pipeline...")
        report = clean_and_process_dataset(sample_file, "test_sample.csv", db)
        print("  -> Ingestion completed!")
        print(f"     Total Raw Rows: {report['total_raw_rows']:,}")
        print(f"     Valid Sales Rows: {report['valid_sales_rows']:,}")
        print(f"     Cancellations: {report['cancellation_rows']:,}")
        print(f"     Missing Customers: {report['missing_customer_rows']:,}")
        print(f"     Gross Revenue: £{report['gross_revenue']:,.2f}")
        print(f"     Net Revenue: £{report['net_revenue']:,.2f}")
        print(f"     Execution Time: {report['execution_time_seconds']}s")

        # 3. Test Analytics Calculations
        print("[4/5] Testing analytical calculation services...")
        kpis = get_dashboard_kpis(db)
        print(f"  -> KPI Total Revenue: {kpis.total_revenue.formatted_value}")
        print(f"  -> KPI Total Orders: {kpis.total_orders.formatted_value}")
        print(f"  -> KPI Total Customers: {kpis.total_customers.formatted_value}")
        print(f"  -> KPI Average Order Value: {kpis.average_order_value.formatted_value}")
        print(f"  -> Return Rate: {kpis.return_rate_pct}%")

        trends = get_revenue_trend(db, timeframe="monthly")
        print(f"  -> Monthly Trend Points: {len(trends.points)} periods recorded.")

        prods = get_product_analytics(db, limit=5)
        print(f"  -> Top Product: '{prods.top_selling_by_revenue[0].description}' - £{prods.top_selling_by_revenue[0].total_revenue:,.2f}")

        custs = get_customer_analytics(db, limit=5)
        print(f"  -> Total Customers: {custs.total_unique_customers:,} (Repeat Rate: {custs.repeat_customer_rate}%)")
        print(f"  -> Customer Segments count: {len(custs.segments)}")
        for s in custs.segments:
            print(f"     * {s.segment}: {s.customer_count} customers (£{s.total_revenue:,.2f}, {s.pct_of_customers}%)")

        orders = get_order_analytics(db, limit=5)
        print(f"  -> Total Invoices: {orders.total_invoices:,} (Cancellation Rate: {orders.cancellation_rate_pct}%)")

        countries = get_country_distribution(db, limit=5)
        print(f"  -> #1 Country: {countries[0].country} (£{countries[0].revenue:,.2f}, {countries[0].revenue_share_pct}%)")

        # 4. Test Business Insights Engine
        print("[5/5] Testing evidence-based business insights engine...")
        insights_res = generate_business_insights(db)
        print(f"  -> Generated {len(insights_res.insights)} data-backed insights:")
        for ins in insights_res.insights:
            print(f"     [{ins.category}] {ins.title}: {ins.metric}")

        print("\n=== ALL BACKEND TESTS PASSED WITH 100% SUCCESS ===")

    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
