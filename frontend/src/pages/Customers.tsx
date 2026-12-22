import React, { useState, useEffect } from 'react';
import { Users, UserCheck, DollarSign, Award, Search, ArrowUpDown, Eye, X } from 'lucide-react';
import { apiClient } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { Badge } from '../components/common/Badge';
import { CustomerSegmentSummary, CustomerItem } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatters';

const SEGMENT_BADGES: Record<string, 'emerald' | 'amber' | 'sage' | 'neutral' | 'danger'> = {
  'Champions': 'emerald',
  'Loyal Customers': 'sage',
  'Potential Loyalists': 'amber',
  'New Customers': 'emerald',
  'Promising': 'sage',
  'At Risk': 'amber',
  'Hibernating': 'neutral',
};

export const Customers: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);

  // Paginated Table State
  const [activeSegment, setActiveSegment] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('total_spend');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [customerList, setCustomerList] = useState<CustomerItem[]>([]);
  const [tableLoading, setTableLoading] = useState(false);

  // Detail Modal
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const res = await apiClient.getCustomers(10);
      setAnalytics(res);
      setIsLoaded(true);
    } catch (err) {
      console.error("Failed to load customer analytics:", err);
      setIsLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomerTable = async () => {
    try {
      setTableLoading(true);
      const res = await apiClient.listCustomers({
        segment: activeSegment === 'All' ? undefined : activeSegment,
        search: search.trim() || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
        page,
        page_size: 15
      });
      setCustomerList(res.items);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error("Failed to load customer list:", err);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      loadCustomerTable();
    }
  }, [isLoaded, activeSegment, search, sortBy, sortOrder, page]);

  const handleInspect = async (customerId: string) => {
    try {
      setModalLoading(true);
      setSelectedCustomer({ customer_id: customerId });
      const res = await apiClient.getCustomerProfile(customerId);
      setSelectedCustomer(res);
    } catch (err) {
      console.error("Failed to load customer profile:", err);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Running RFM behavioral segmentation..." />;
  if (!isLoaded || !analytics) return <EmptyState onDatasetLoaded={loadOverview} />;

  return (
    <div className="space-y-8">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
          <span className="text-xs text-[#929B95] font-medium">Unique Buyers</span>
          <p className="text-2xl font-bold font-heading text-[#E8EAE6] mt-2">
            {formatNumber(analytics.total_unique_customers)}
          </p>
          <p className="text-xs text-[#929B95] mt-1">Identified non-null Customer IDs</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-[#10B981]/30 shadow-lg">
          <span className="text-xs text-[#10B981] font-semibold">Repeat Customer Rate</span>
          <p className="text-2xl font-bold font-heading text-[#10B981] mt-2">
            {analytics.repeat_customer_rate}%
          </p>
          <p className="text-xs text-[#929B95] mt-1">
            {formatNumber(analytics.repeat_customers)} customers ordered &gt;1 times
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
          <span className="text-xs text-[#929B95] font-medium">One-Time Buyers</span>
          <p className="text-2xl font-bold font-heading text-[#E8EAE6] mt-2">
            {formatNumber(analytics.one_time_buyers)}
          </p>
          <p className="text-xs text-[#929B95] mt-1">First-purchase onboarding target</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-[#E5A84B]/30 shadow-lg">
          <span className="text-xs text-[#E5A84B] font-semibold">Average Lifetime Value</span>
          <p className="text-2xl font-bold font-heading text-[#E5A84B] mt-2">
            {formatCurrency(analytics.avg_customer_lifetime_value)}
          </p>
          <p className="text-xs text-[#929B95] mt-1">Mean historical spend per account</p>
        </div>
      </div>

      {/* RFM Segment Cohorts Overview */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
        <div className="pb-4 border-b border-white/[0.06] mb-5">
          <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">RFM Behavioral Cohorts</h3>
          <p className="text-xs text-[#929B95] mt-1">
            Segmented by Recency (last order days), Frequency (order count), and Monetary (total spend)
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {analytics.segments.map((s: CustomerSegmentSummary) => (
            <div
              key={s.segment}
              onClick={() => {
                setActiveSegment(s.segment === activeSegment ? 'All' : s.segment);
                setPage(1);
              }}
              className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                activeSegment === s.segment
                  ? 'bg-[#10B981]/15 border-[#10B981]/40 shadow-lg shadow-[#10B981]/15'
                  : 'bg-[#151819] border-white/[0.06] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Badge variant={SEGMENT_BADGES[s.segment] || 'neutral'}>
                  {s.segment}
                </Badge>
                <span className="text-xs font-bold text-[#E8EAE6]">{s.pct_of_customers}%</span>
              </div>
              <p className="text-base font-extrabold font-heading text-[#E8EAE6]">
                {formatNumber(s.customer_count)} <span className="text-xs font-normal text-[#929B95]">users</span>
              </p>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/[0.04] text-[11px] text-[#929B95]">
                <span>Total: {formatCurrency(s.total_revenue)}</span>
                <span className="text-[#10B981] font-semibold">{s.pct_of_revenue}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.06] mb-6">
          <div>
            <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Customer Registry</h3>
            <p className="text-xs text-[#929B95] mt-1">Individual accounts, RFM quintile scores and transaction depth</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#929B95]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Customer ID or country..."
                className="w-full bg-[#151819] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#E8EAE6] placeholder-[#929B95] focus:outline-none focus:border-[#10B981]/50"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#151819] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-[#E8EAE6] focus:outline-none focus:border-[#10B981]/50"
            >
              <option value="total_spend">Sort by Total Spend</option>
              <option value="total_orders">Sort by Orders</option>
              <option value="recency_days">Sort by Recency</option>
              <option value="total_quantity">Sort by Units</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="p-2 rounded-xl bg-[#151819] border border-white/[0.08] text-[#929B95] hover:text-[#E8EAE6] transition-colors"
              title="Toggle sort direction"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {tableLoading ? (
            <LoadingSpinner label="Filtering customers..." size="sm" />
          ) : customerList.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#929B95]">
              No customers found for filter "{activeSegment}"
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-[#929B95]">
                  <th className="pb-3 font-medium">Customer ID</th>
                  <th className="pb-3 font-medium">Country</th>
                  <th className="pb-3 font-medium">Segment</th>
                  <th className="pb-3 font-medium text-center">RFM Score</th>
                  <th className="pb-3 font-medium text-right">Recency</th>
                  <th className="pb-3 font-medium text-right">Orders</th>
                  <th className="pb-3 font-medium text-right">Total Units</th>
                  <th className="pb-3 font-medium text-right">Lifetime Spend</th>
                  <th className="pb-3 font-medium text-center">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {customerList.map((c) => (
                  <tr key={c.customer_id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 font-mono font-bold text-[#E8EAE6]">#{c.customer_id}</td>
                    <td className="py-3 text-[#929B95]">{c.country}</td>
                    <td className="py-3">
                      <Badge variant={SEGMENT_BADGES[c.segment] || 'neutral'}>
                        {c.segment}
                      </Badge>
                    </td>
                    <td className="py-3 text-center">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/5 text-[#E5A84B] font-bold">
                        {c.rfm_score}
                      </span>
                    </td>
                    <td className="py-3 text-right text-[#929B95]">{c.recency_days}d ago</td>
                    <td className="py-3 text-right text-[#929B95]">{formatNumber(c.total_orders)}</td>
                    <td className="py-3 text-right text-[#929B95]">{formatNumber(c.total_quantity)}</td>
                    <td className="py-3 text-right font-bold text-[#10B981]">
                      {formatCurrency(c.total_spend)}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => handleInspect(c.customer_id)}
                        className="p-1 rounded-lg text-[#929B95] hover:text-[#10B981] hover:bg-[#10B981]/10 transition-colors cursor-pointer"
                        title="View Customer Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-white/[0.06] mt-4 text-xs text-[#929B95]">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 rounded-lg bg-[#151819] border border-white/[0.08] hover:bg-white/5 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 rounded-lg bg-[#151819] border border-white/[0.08] hover:bg-white/5 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Customer 360 Profile Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1B1F20] border border-white/10 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <span className="font-mono text-xs text-[#10B981] font-bold">
                  CUSTOMER #{selectedCustomer.profile?.customer_id || selectedCustomer.customer_id}
                </span>
                <h3 className="text-lg font-bold font-heading text-[#E8EAE6] mt-0.5">
                  {selectedCustomer.profile?.country} Account
                </h3>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-lg text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalLoading ? (
              <LoadingSpinner label="Fetching customer ledger..." size="sm" />
            ) : selectedCustomer.profile ? (
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Lifetime Spend</span>
                    <span className="text-sm font-bold text-[#10B981]">
                      {formatCurrency(selectedCustomer.profile.total_spend)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Orders Count</span>
                    <span className="text-sm font-bold text-[#E8EAE6]">
                      {selectedCustomer.profile.total_orders}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Recency</span>
                    <span className="text-sm font-bold text-[#E5A84B]">
                      {selectedCustomer.profile.recency_days} days
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Segment</span>
                    <span className="text-xs font-bold text-[#10B981]">
                      {selectedCustomer.profile.segment}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-[#929B95] mb-2">Purchase History Line Items</h4>
                  <div className="overflow-x-auto max-h-48 border border-white/[0.06] rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#151819] text-[#929B95]">
                        <tr>
                          <th className="p-2 font-medium">Invoice #</th>
                          <th className="p-2 font-medium">Date</th>
                          <th className="p-2 font-medium">Product</th>
                          <th className="p-2 font-medium text-right">Qty</th>
                          <th className="p-2 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.04]">
                        {selectedCustomer.recent_invoices?.map((tx: any, i: number) => (
                          <tr key={i} className="hover:bg-white/[0.02]">
                            <td className="p-2 font-mono text-[#E8EAE6]">{tx.invoice_no}</td>
                            <td className="p-2 text-[#929B95]">{tx.date}</td>
                            <td className="p-2 text-[#E8EAE6] max-w-xs truncate">{tx.description}</td>
                            <td className="p-2 text-right text-[#929B95]">{tx.quantity}</td>
                            <td className="p-2 text-right font-semibold text-[#10B981]">{formatCurrency(tx.line_total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
