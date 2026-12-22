import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, CreditCard } from 'lucide-react';
import { apiClient } from '../services/api';
import { KpiCard } from '../components/dashboard/KpiCard';
import { RevenueTrendChart } from '../components/charts/RevenueTrendChart';
import { RfmSegmentDistribution } from '../components/charts/RfmSegmentDistribution';
import { TopProductsTable } from '../components/dashboard/TopProductsTable';
import { RecentOrdersTable } from '../components/dashboard/RecentOrdersTable';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { DashboardKpis, TimeSeriesPoint, ProductItem, OrderItem, CustomerSegmentSummary } from '../types';
import { PageId } from '../components/layout/Sidebar';

interface OverviewProps {
  onNavigate: (page: PageId) => void;
  onRefreshTrigger?: number;
}

export const Overview: React.FC<OverviewProps> = ({ onNavigate, onRefreshTrigger }) => {
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [trendData, setTrendData] = useState<TimeSeriesPoint[]>([]);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [topProducts, setTopProducts] = useState<ProductItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [segments, setSegments] = useState<CustomerSegmentSummary[]>([]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await apiClient.getDashboardOverview();
      if (res.is_loaded) {
        setIsLoaded(true);
        setKpis(res.kpis);
        setTrendData(res.revenue_trend.points);
        setTopProducts(res.top_products);
        setRecentOrders(res.recent_orders);
        setSegments(res.customer_segments);
      } else {
        setIsLoaded(false);
      }
    } catch (err) {
      console.error("Failed to load dashboard overview:", err);
      setIsLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [onRefreshTrigger]);

  const handleTimeframeChange = async (t: 'daily' | 'weekly' | 'monthly') => {
    setTimeframe(t);
    try {
      const res = await apiClient.getSalesTrends(t);
      setTrendData(res.points);
    } catch (err) {
      console.error("Failed to update timeframe:", err);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading intelligence overview..." />;
  }

  if (!isLoaded || !kpis) {
    return <EmptyState onDatasetLoaded={loadData} />;
  }

  return (
    <div className="space-y-8">
      {/* 4 Floating KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          metric={kpis.total_revenue}
          icon={DollarSign}
          accentColor="#10B981"
        />
        <KpiCard
          metric={kpis.total_orders}
          icon={ShoppingBag}
          accentColor="#A3B18A"
        />
        <KpiCard
          metric={kpis.total_customers}
          icon={Users}
          accentColor="#E5A84B"
        />
        <KpiCard
          metric={kpis.average_order_value}
          icon={CreditCard}
          accentColor="#10B981"
        />
      </div>

      {/* Middle Grid: Main Sales Chart & Customer RFM Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueTrendChart
            data={trendData}
            timeframe={timeframe}
            onTimeframeChange={handleTimeframeChange}
          />
        </div>
        <div>
          <RfmSegmentDistribution segments={segments} />
        </div>
      </div>

      {/* Bottom Grid: Top Products & Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopProductsTable
          products={topProducts}
          onViewAll={() => onNavigate('products')}
        />
        <RecentOrdersTable
          orders={recentOrders}
          onViewAll={() => onNavigate('orders')}
        />
      </div>
    </div>
  );
};
