import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownRight, Globe, Calendar } from 'lucide-react';
import { apiClient } from '../services/api';
import { RevenueTrendChart } from '../components/charts/RevenueTrendChart';
import { GeoDistributionChart } from '../components/charts/GeoDistributionChart';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { TimeSeriesPoint, CountryRevenueItem } from '../types';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export const SalesAnalytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [trendData, setTrendData] = useState<TimeSeriesPoint[]>([]);
  const [countryData, setCountryData] = useState<CountryRevenueItem[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [trends, countries, monthly, kpiRes] = await Promise.all([
        apiClient.getSalesTrends(timeframe),
        apiClient.getCountryRevenue(10),
        apiClient.getMonthlyComparison(),
        apiClient.getKpis()
      ]);
      setTrendData(trends.points);
      setCountryData(countries);
      setMonthlyData(monthly);
      setKpis(kpiRes);
      setIsLoaded(true);
    } catch (err) {
      console.error("Failed to load sales analytics:", err);
      setIsLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [timeframe]);

  if (loading) return <LoadingSpinner label="Compiling sales telemetry..." />;
  if (!isLoaded) return <EmptyState onDatasetLoaded={loadData} />;

  return (
    <div className="space-y-8">
      {/* Sales Summary Metric Cards */}
      {kpis && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
            <span className="text-xs text-[#929B95] font-medium">Gross Sales Volume</span>
            <p className="text-2xl font-bold font-heading text-[#E8EAE6] mt-2">
              {formatCurrency(kpis.gross_sales)}
            </p>
            <p className="text-xs text-[#929B95] mt-1">
              Across {formatNumber(kpis.total_items_sold)} total units sold
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
            <span className="text-xs text-[#929B95] font-medium">Refunds & Cancellations</span>
            <p className="text-2xl font-bold font-heading text-red-400 mt-2">
              -{formatCurrency(kpis.total_returns_amount)}
            </p>
            <p className="text-xs text-[#929B95] mt-1">
              Cancellation value rate: <span className="text-[#E5A84B] font-semibold">{kpis.return_rate_pct}%</span>
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#1B1F20] border border-[#10B981]/30 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#10B981]/10 rounded-full blur-xl pointer-events-none" />
            <span className="text-xs text-[#10B981] font-semibold">Net Recognized Revenue</span>
            <p className="text-2xl font-extrabold font-heading text-[#10B981] mt-2">
              {formatCurrency(kpis.net_sales)}
            </p>
            <p className="text-xs text-[#929B95] mt-1">
              Gross sales minus all cancelled/returned items
            </p>
          </div>
        </div>
      )}

      {/* Main Revenue Trend Chart */}
      <RevenueTrendChart
        data={trendData}
        timeframe={timeframe}
        onTimeframeChange={(t) => setTimeframe(t)}
        title="Revenue Trajectory & Sales Cadence"
        subtitle="Filter sales turnover dynamically across daily, weekly, or monthly intervals"
      />

      {/* Dual Section: Geographic Analysis & Monthly Comparison Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GeoDistributionChart data={countryData} />

        {/* Month-over-Month Comparison Table */}
        <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-white/[0.06] mb-4">
              <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Month-over-Month Cadence</h3>
              <p className="text-xs text-[#929B95] mt-1">Sequential performance growth and order statistics</p>
            </div>

            <div className="overflow-x-auto max-h-72">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[#929B95] sticky top-0 bg-[#1B1F20]">
                    <th className="pb-2 font-medium">Month</th>
                    <th className="pb-2 font-medium text-right">Revenue</th>
                    <th className="pb-2 font-medium text-right">Orders</th>
                    <th className="pb-2 font-medium text-right">AOV</th>
                    <th className="pb-2 font-medium text-right">MoM Growth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {monthlyData.map((m) => (
                    <tr key={m.month} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 font-medium text-[#E8EAE6]">{m.month}</td>
                      <td className="py-2.5 text-right font-semibold text-[#10B981]">
                        {formatCurrency(m.revenue)}
                      </td>
                      <td className="py-2.5 text-right text-[#929B95]">{formatNumber(m.orders)}</td>
                      <td className="py-2.5 text-right text-[#929B95]">{formatCurrency(m.aov)}</td>
                      <td className="py-2.5 text-right font-semibold">
                        {m.mom_growth_pct !== null ? (
                          <span className={m.mom_growth_pct >= 0 ? 'text-[#10B981]' : 'text-red-400'}>
                            {formatPercent(m.mom_growth_pct)}
                          </span>
                        ) : (
                          <span className="text-[#929B95]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
