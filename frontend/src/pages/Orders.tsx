import React, { useState, useEffect } from 'react';
import { ShoppingBag, AlertTriangle, CheckCircle, Search, Eye, X } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { apiClient } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { Badge } from '../components/common/Badge';
import { OrderItem } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatters';

export const Orders: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);

  // Paginated Orders State
  const [statusFilter, setStatusFilter] = useState<'All' | 'Completed' | 'Cancelled'>('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [ordersList, setOrdersList] = useState<OrderItem[]>([]);
  const [tableLoading, setTableLoading] = useState(false);

  // Invoice Inspection Modal
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const res = await apiClient.getOrders(10);
      setAnalytics(res);
      setIsLoaded(true);
    } catch (err) {
      console.error("Failed to load orders overview:", err);
      setIsLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  const loadOrdersTable = async () => {
    try {
      setTableLoading(true);
      const res = await apiClient.listOrders({
        status: statusFilter,
        search: search.trim() || undefined,
        page,
        page_size: 15
      });
      setOrdersList(res.items);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error("Failed to load orders table:", err);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      loadOrdersTable();
    }
  }, [isLoaded, statusFilter, search, page]);

  const handleInspect = async (invoiceNo: string) => {
    try {
      setModalLoading(true);
      setSelectedInvoice({ invoice_no: invoiceNo });
      const res = await apiClient.getOrderDetail(invoiceNo);
      setSelectedInvoice(res);
    } catch (err) {
      console.error("Failed to load order line items:", err);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Auditing transaction invoices..." />;
  if (!isLoaded || !analytics) return <EmptyState onDatasetLoaded={loadOverview} />;

  return (
    <div className="space-y-8">
      {/* Macro Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
          <span className="text-xs text-[#929B95] font-medium">Total Invoices</span>
          <p className="text-2xl font-bold font-heading text-[#E8EAE6] mt-2">
            {formatNumber(analytics.total_invoices)}
          </p>
          <p className="text-xs text-[#929B95] mt-1">
            {formatNumber(analytics.valid_orders_count)} completed transactions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-[#10B981]/30 shadow-lg">
          <span className="text-xs text-[#10B981] font-semibold">Average Order Value</span>
          <p className="text-2xl font-bold font-heading text-[#10B981] mt-2">
            {formatCurrency(analytics.avg_order_value)}
          </p>
          <p className="text-xs text-[#929B95] mt-1">Per completed customer order</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
          <span className="text-xs text-[#929B95] font-medium">Basket Depth</span>
          <p className="text-2xl font-bold font-heading text-[#E8EAE6] mt-2">
            {analytics.avg_items_per_order} <span className="text-sm font-normal text-[#929B95]">units</span>
          </p>
          <p className="text-xs text-[#929B95] mt-1">Mean quantity per invoice</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-red-500/30 shadow-lg">
          <span className="text-xs text-red-400 font-semibold">Cancellation Rate</span>
          <p className="text-2xl font-bold font-heading text-red-400 mt-2">
            {analytics.cancellation_rate_pct}%
          </p>
          <p className="text-xs text-[#929B95] mt-1">
            {formatNumber(analytics.cancelled_invoices_count)} cancelled / refunded orders
          </p>
        </div>
      </div>

      {/* Order Volume Cadence Chart */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
        <div className="pb-4 border-b border-white/[0.06] mb-4">
          <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Invoice Processing Cadence</h3>
          <p className="text-xs text-[#929B95] mt-1">Monthly breakdown of successful deliveries vs cancellations</p>
        </div>

        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.order_volume_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#929B95" fontSize={11} tickLine={false} />
              <YAxis stroke="#929B95" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[#1B1F20] border border-white/10 p-3 rounded-xl shadow-2xl">
                        <p className="text-xs font-bold text-[#E8EAE6] mb-1">{label}</p>
                        <p className="text-xs text-[#10B981]">Valid Orders: {payload[0]?.value}</p>
                        <p className="text-xs text-red-400">Cancelled: {payload[1]?.value}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="orders" fill="#10B981" radius={[4, 4, 0, 0]} name="Completed" />
              <Bar dataKey="cancelled_orders" fill="#EF4444" radius={[4, 4, 0, 0]} name="Cancelled" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Orders Directory Table */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.06] mb-6">
          <div>
            <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Invoice Master Registry</h3>
            <p className="text-xs text-[#929B95] mt-1">Full audit of all transaction headers and line items</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status Segment Filter */}
            <div className="flex items-center space-x-1 p-1 bg-[#151819] border border-white/[0.06] rounded-xl">
              {(['All', 'Completed', 'Cancelled'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setStatusFilter(s);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    statusFilter === s
                      ? 'bg-[#10B981] text-[#111315]'
                      : 'text-[#929B95] hover:text-[#E8EAE6]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#929B95]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Invoice # or Customer..."
                className="w-full bg-[#151819] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#E8EAE6] placeholder-[#929B95] focus:outline-none focus:border-[#10B981]/50"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {tableLoading ? (
            <LoadingSpinner label="Filtering orders..." size="sm" />
          ) : ordersList.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#929B95]">
              No invoices found matching current filter
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-[#929B95]">
                  <th className="pb-3 font-medium">Invoice #</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Date & Time</th>
                  <th className="pb-3 font-medium">Country</th>
                  <th className="pb-3 font-medium text-right">Units</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                  <th className="pb-3 font-medium text-center">Status</th>
                  <th className="pb-3 font-medium text-center">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {ordersList.map((o) => (
                  <tr key={o.invoice_no} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 font-mono font-medium text-[#E8EAE6]">{o.invoice_no}</td>
                    <td className="py-3 text-[#929B95]">
                      {o.customer_id === 'Anonymous' ? (
                        <span className="italic text-[#929B95]/60">Anonymous</span>
                      ) : (
                        <span className="text-[#E8EAE6] font-mono">#{o.customer_id}</span>
                      )}
                    </td>
                    <td className="py-3 text-[#929B95]">{o.invoice_date}</td>
                    <td className="py-3 text-[#E8EAE6]">{o.country}</td>
                    <td className="py-3 text-right text-[#929B95]">{formatNumber(o.quantity)}</td>
                    <td className="py-3 text-right font-bold text-[#10B981]">
                      {formatCurrency(o.revenue)}
                    </td>
                    <td className="py-3 text-center">
                      <Badge variant={o.is_cancelled ? 'danger' : 'emerald'}>
                        {o.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => handleInspect(o.invoice_no)}
                        className="p-1 rounded-lg text-[#929B95] hover:text-[#10B981] hover:bg-[#10B981]/10 transition-colors cursor-pointer"
                        title="View Line Items"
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

        {/* Pagination */}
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

      {/* Invoice Line Items Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1B1F20] border border-white/10 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <span className="font-mono text-xs text-[#E5A84B] font-bold">
                  INVOICE #{selectedInvoice.invoice_no}
                </span>
                <h3 className="text-lg font-bold font-heading text-[#E8EAE6] mt-0.5">
                  Itemized Order Breakdown
                </h3>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1.5 rounded-lg text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalLoading ? (
              <LoadingSpinner label="Fetching invoice line items..." size="sm" />
            ) : selectedInvoice.line_items ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Order Total</span>
                    <span className="text-sm font-bold text-[#10B981]">
                      {formatCurrency(selectedInvoice.total_amount)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Total Units</span>
                    <span className="text-sm font-bold text-[#E8EAE6]">
                      {selectedInvoice.total_quantity}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Status</span>
                    <span className="text-xs font-bold text-[#E8EAE6]">
                      {selectedInvoice.status}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto max-h-56 border border-white/[0.06] rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#151819] text-[#929B95]">
                      <tr>
                        <th className="p-2 font-medium">SKU</th>
                        <th className="p-2 font-medium">Description</th>
                        <th className="p-2 font-medium text-right">Qty</th>
                        <th className="p-2 font-medium text-right">Price</th>
                        <th className="p-2 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {selectedInvoice.line_items.map((item: any, i: number) => (
                        <tr key={i} className="hover:bg-white/[0.02]">
                          <td className="p-2 font-mono text-[#E5A84B]">{item.stock_code}</td>
                          <td className="p-2 text-[#E8EAE6] max-w-xs truncate">{item.description}</td>
                          <td className="p-2 text-right text-[#929B95]">{item.quantity}</td>
                          <td className="p-2 text-right text-[#929B95]">{formatCurrency(item.unit_price)}</td>
                          <td className="p-2 text-right font-semibold text-[#10B981]">{formatCurrency(item.line_total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
