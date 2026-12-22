export interface DatasetStatus {
  is_loaded: boolean;
  filename?: string;
  upload_date?: string;
  total_records: number;
  valid_sales_records: number;
  cancellations: number;
  date_min?: string;
  date_max?: string;
  total_net_revenue: number;
}

export interface KpiMetric {
  title: string;
  value: number;
  formatted_value: string;
  previous_value?: number | null;
  change_pct?: number | null;
  trend: 'up' | 'down' | 'neutral';
  unit?: string;
}

export interface DashboardKpis {
  total_revenue: KpiMetric;
  total_orders: KpiMetric;
  total_customers: KpiMetric;
  average_order_value: KpiMetric;
  net_sales: number;
  gross_sales: number;
  total_returns_amount: number;
  return_rate_pct: number;
  total_items_sold: number;
}

export interface TimeSeriesPoint {
  date: string;
  revenue: number;
  orders: number;
  quantity: number;
}

export interface RevenueTrendResponse {
  timeframe: 'daily' | 'weekly' | 'monthly';
  points: TimeSeriesPoint[];
}

export interface ProductItem {
  stock_code: string;
  description: string;
  total_quantity: number;
  total_revenue: number;
  order_count: number;
  return_count: number;
  avg_unit_price: number;
}

export interface ProductAnalyticsResponse {
  top_selling_by_revenue: ProductItem[];
  top_selling_by_quantity: ProductItem[];
  lowest_performing: ProductItem[];
  total_unique_products: number;
}

export interface CustomerSegmentSummary {
  segment: string;
  customer_count: number;
  pct_of_customers: number;
  total_revenue: number;
  pct_of_revenue: number;
  avg_order_value: number;
  avg_spend_per_customer: number;
}

export interface CustomerItem {
  customer_id: string;
  country: string;
  first_purchase?: string;
  last_purchase?: string;
  total_orders: number;
  total_spend: number;
  total_quantity: number;
  recency_days: number;
  frequency: number;
  monetary: number;
  r_score: number;
  f_score: number;
  m_score: number;
  rfm_score: string;
  segment: string;
}

export interface CustomerAnalyticsResponse {
  total_unique_customers: number;
  repeat_customers: number;
  repeat_customer_rate: number;
  one_time_buyers: number;
  avg_customer_lifetime_value: number;
  segments: CustomerSegmentSummary[];
  top_customers: CustomerItem[];
}

export interface OrderItem {
  invoice_no: string;
  customer_id: string;
  invoice_date: string;
  quantity: number;
  revenue: number;
  country: string;
  is_cancelled: boolean;
  status: string;
}

export interface OrderVolumePoint {
  date: string;
  orders: number;
  cancelled_orders: number;
}

export interface OrderAnalyticsResponse {
  total_invoices: number;
  valid_orders_count: number;
  cancelled_invoices_count: number;
  cancellation_rate_pct: number;
  avg_order_value: number;
  avg_items_per_order: number;
  order_volume_trends: OrderVolumePoint[];
  recent_orders: OrderItem[];
}

export interface CountryRevenueItem {
  country: string;
  revenue: number;
  order_count: number;
  customer_count: number;
  revenue_share_pct: number;
}

export interface InsightCard {
  id: string;
  category: 'Sales' | 'Customer' | 'Product' | 'Operations';
  type: 'positive' | 'warning' | 'info' | 'actionable';
  title: string;
  metric: string;
  explanation: string;
  recommendation?: string;
}

export interface BusinessInsightsResponse {
  generated_at: string;
  dataset_period: string;
  insights: InsightCard[];
  summary_stats: Record<string, any>;
}

export interface CleaningSummary {
  filename: string;
  total_raw_rows: number;
  valid_sales_rows: number;
  cancellation_rows: number;
  missing_customer_rows: number;
  missing_description_rows: number;
  duplicate_rows_removed: number;
  min_date?: string;
  max_date?: string;
  gross_revenue: number;
  refund_amount: number;
  net_revenue: number;
  execution_time_seconds: number;
  sample_preview: any[];
}
