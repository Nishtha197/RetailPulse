-- =====================================================================
-- RetailPulse - Analytical SQL Queries
-- Database Engine: SQLite 3 / ANSI SQL
-- Description: Core analytical and business intelligence queries
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. MONTHLY REVENUE, ORDERS & AVERAGE BASKET SIZE
-- Computes monthly gross revenue, total valid orders, total units,
-- and calculates the average order value (AOV).
-- ---------------------------------------------------------------------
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


-- ---------------------------------------------------------------------
-- 2. TOP 10 BEST-SELLING PRODUCTS BY NET REVENUE
-- Ranks catalog items by sales turnover and tracks unit volume and orders.
-- ---------------------------------------------------------------------
SELECT 
    stock_code,
    description,
    SUM(quantity) AS total_units_sold,
    COUNT(DISTINCT invoice_no) AS distinct_orders,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(AVG(unit_price), 2) AS avg_selling_price
FROM transactions
WHERE is_cancelled = 0 AND quantity > 0
GROUP BY stock_code, description
ORDER BY total_revenue DESC
LIMIT 10;


-- ---------------------------------------------------------------------
-- 3. GEOGRAPHIC SALES BREAKDOWN AND INTERNATIONAL MARKET SHARE
-- Calculates the contribution of each country to total revenue.
-- ---------------------------------------------------------------------
WITH TotalGross AS (
    SELECT SUM(line_total) AS grand_total
    FROM transactions
    WHERE is_cancelled = 0 AND quantity > 0
)
SELECT 
    t.country,
    ROUND(SUM(t.line_total), 2) AS total_revenue,
    COUNT(DISTINCT t.invoice_no) AS total_orders,
    COUNT(DISTINCT t.customer_id) AS distinct_customers,
    ROUND((SUM(t.line_total) / tg.grand_total) * 100, 2) AS revenue_share_percentage
FROM transactions t
CROSS JOIN TotalGross tg
WHERE t.is_cancelled = 0 AND t.quantity > 0
GROUP BY t.country
ORDER BY total_revenue DESC
LIMIT 15;


-- ---------------------------------------------------------------------
-- 4. CUSTOMER REPEAT PURCHASE RATE AND ORDER FREQUENCY
-- Identifies one-time buyers versus repeat customers.
-- ---------------------------------------------------------------------
WITH CustomerOrderStats AS (
    SELECT 
        customer_id,
        COUNT(DISTINCT invoice_no) AS order_count,
        SUM(line_total) AS total_spend
    FROM transactions
    WHERE is_cancelled = 0 AND customer_id IS NOT NULL AND customer_id != ''
    GROUP BY customer_id
)
SELECT 
    CASE 
        WHEN order_count = 1 THEN '1 Order (One-Time)'
        WHEN order_count BETWEEN 2 AND 5 THEN '2-5 Orders (Repeat)'
        WHEN order_count BETWEEN 6 AND 10 THEN '6-10 Orders (Frequent)'
        ELSE '10+ Orders (VIP)'
    END AS customer_tier,
    COUNT(customer_id) AS customer_count,
    ROUND(SUM(total_spend), 2) AS total_revenue,
    ROUND(AVG(total_spend), 2) AS avg_spend_per_customer
FROM CustomerOrderStats
GROUP BY customer_tier
ORDER BY total_revenue DESC;


-- ---------------------------------------------------------------------
-- 5. RETURN AND CANCELLATION RATE AUDIT
-- Measures the proportion of cancelled invoices and the monetary
-- impact of returns against gross volume.
-- ---------------------------------------------------------------------
SELECT 
    COUNT(DISTINCT invoice_no) AS total_invoices_generated,
    COUNT(DISTINCT CASE WHEN is_cancelled = 1 THEN invoice_no END) AS cancelled_invoices,
    ROUND(
        (CAST(COUNT(DISTINCT CASE WHEN is_cancelled = 1 THEN invoice_no END) AS FLOAT) / 
        COUNT(DISTINCT invoice_no)) * 100, 
        2
    ) AS cancellation_rate_percentage,
    ROUND(SUM(CASE WHEN is_cancelled = 0 THEN line_total ELSE 0 END), 2) AS gross_sales_value,
    ROUND(SUM(CASE WHEN is_cancelled = 1 THEN ABS(line_total) ELSE 0 END), 2) AS total_refunded_value
FROM transactions;


-- ---------------------------------------------------------------------
-- 6. RFM SEGMENT DISTRIBUTION SUMMARY
-- Aggregates customer counts, average spend, and revenue contribution
-- across segmented cohorts.
-- ---------------------------------------------------------------------
SELECT 
    segment,
    COUNT(customer_id) AS customer_count,
    ROUND(SUM(total_spend), 2) AS aggregate_spend,
    ROUND(AVG(total_spend), 2) AS average_clv,
    ROUND(AVG(recency_days), 1) AS avg_days_since_last_order,
    ROUND(AVG(frequency), 1) AS avg_order_frequency
FROM customers
GROUP BY segment
ORDER BY aggregate_spend DESC;
