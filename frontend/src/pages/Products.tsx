import React, { useState, useEffect } from 'react';
import { Package, Search, ArrowUpDown, Eye, X } from 'lucide-react';
import { apiClient } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ProductItem } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatters';

export const Products: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [topRevenue, setTopRevenue] = useState<ProductItem[]>([]);
  const [topQuantity, setTopQuantity] = useState<ProductItem[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);

  // Paginated catalog table
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('total_revenue');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [catalogItems, setCatalogItems] = useState<ProductItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);

  // Detail Modal
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const res = await apiClient.getProducts(5);
      setTopRevenue(res.top_selling_by_revenue);
      setTopQuantity(res.top_selling_by_quantity);
      setTotalProducts(res.total_unique_products);
      setIsLoaded(true);
    } catch (err) {
      console.error("Failed to load products overview:", err);
      setIsLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  const loadCatalog = async () => {
    try {
      setCatalogLoading(true);
      const res = await apiClient.listProducts({
        search: search.trim() || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
        page,
        page_size: 15
      });
      setCatalogItems(res.items);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error("Failed to load catalog items:", err);
    } finally {
      setCatalogLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      loadCatalog();
    }
  }, [isLoaded, search, sortBy, sortOrder, page]);

  const handleInspect = async (stockCode: string) => {
    try {
      setModalLoading(true);
      setSelectedProduct({ stock_code: stockCode });
      const res = await apiClient.getProductDetail(stockCode);
      setSelectedProduct(res);
    } catch (err) {
      console.error("Failed to load product detail:", err);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Indexing product inventory..." />;
  if (!isLoaded) return <EmptyState onDatasetLoaded={loadOverview} />;

  return (
    <div className="space-y-8">
      {/* Top Benchmark KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-lg">
          <span className="text-xs text-[#929B95] font-medium">Catalog Footprint</span>
          <p className="text-2xl font-bold font-heading text-[#E8EAE6] mt-2">
            {formatNumber(totalProducts)}
          </p>
          <p className="text-xs text-[#929B95] mt-1">Unique item StockCodes in database</p>
        </div>

        {topRevenue[0] && (
          <div className="p-5 rounded-2xl bg-[#1B1F20] border border-[#10B981]/30 shadow-lg">
            <span className="text-xs text-[#10B981] font-semibold">#1 Revenue Leader</span>
            <p className="text-xl font-bold font-heading text-[#E8EAE6] mt-2 truncate" title={topRevenue[0].description}>
              {topRevenue[0].description}
            </p>
            <p className="text-xs text-[#10B981] font-semibold mt-1">
              {formatCurrency(topRevenue[0].total_revenue)} revenue ({formatNumber(topRevenue[0].total_quantity)} units)
            </p>
          </div>
        )}

        {topQuantity[0] && (
          <div className="p-5 rounded-2xl bg-[#1B1F20] border border-[#E5A84B]/30 shadow-lg">
            <span className="text-xs text-[#E5A84B] font-semibold">#1 Volume Mover</span>
            <p className="text-xl font-bold font-heading text-[#E8EAE6] mt-2 truncate" title={topQuantity[0].description}>
              {topQuantity[0].description}
            </p>
            <p className="text-xs text-[#E5A84B] font-semibold mt-1">
              {formatNumber(topQuantity[0].total_quantity)} units ({formatCurrency(topQuantity[0].total_revenue)})
            </p>
          </div>
        )}
      </div>

      {/* Main Catalog Explorer Table */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.06] mb-6">
          <div>
            <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Catalog Inventory Intelligence</h3>
            <p className="text-xs text-[#929B95] mt-1">Search, sort and analyze item-level commercial performance</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#929B95]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search SKU or description..."
                className="w-full bg-[#151819] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#E8EAE6] placeholder-[#929B95] focus:outline-none focus:border-[#10B981]/50"
              />
            </div>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#151819] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-[#E8EAE6] focus:outline-none focus:border-[#10B981]/50"
            >
              <option value="total_revenue">Sort by Revenue</option>
              <option value="total_quantity">Sort by Units</option>
              <option value="order_count">Sort by Orders</option>
              <option value="return_count">Sort by Returns</option>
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
          {catalogLoading ? (
            <LoadingSpinner label="Filtering catalog..." size="sm" />
          ) : catalogItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#929B95]">
              No products found matching "{search}"
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-[#929B95]">
                  <th className="pb-3 font-medium">SKU</th>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium text-right">Avg Unit Price</th>
                  <th className="pb-3 font-medium text-right">Units Sold</th>
                  <th className="pb-3 font-medium text-right">Invoices</th>
                  <th className="pb-3 font-medium text-right">Returns</th>
                  <th className="pb-3 font-medium text-right">Revenue</th>
                  <th className="pb-3 font-medium text-center">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {catalogItems.map((p) => (
                  <tr key={p.stock_code} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 font-mono font-medium text-[#E5A84B]">{p.stock_code}</td>
                    <td className="py-3 font-medium text-[#E8EAE6] max-w-xs truncate" title={p.description}>
                      {p.description}
                    </td>
                    <td className="py-3 text-right text-[#929B95]">{formatCurrency(p.avg_unit_price)}</td>
                    <td className="py-3 text-right text-[#929B95]">{formatNumber(p.total_quantity)}</td>
                    <td className="py-3 text-right text-[#929B95]">{formatNumber(p.order_count)}</td>
                    <td className="py-3 text-right text-red-400 font-mono">
                      {p.return_count > 0 ? `-${p.return_count}` : '0'}
                    </td>
                    <td className="py-3 text-right font-bold text-[#10B981]">
                      {formatCurrency(p.total_revenue)}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => handleInspect(p.stock_code)}
                        className="p-1 rounded-lg text-[#929B95] hover:text-[#10B981] hover:bg-[#10B981]/10 transition-colors cursor-pointer"
                        title="View product transactions"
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

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1B1F20] border border-white/10 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <span className="font-mono text-xs text-[#E5A84B] font-bold">
                  SKU: {selectedProduct.product?.stock_code || selectedProduct.stock_code}
                </span>
                <h3 className="text-lg font-bold font-heading text-[#E8EAE6] mt-0.5">
                  {selectedProduct.product?.description || "Loading product telemetry..."}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-lg text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalLoading ? (
              <LoadingSpinner label="Fetching transaction history..." size="sm" />
            ) : selectedProduct.product ? (
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Revenue</span>
                    <span className="text-sm font-bold text-[#10B981]">
                      {formatCurrency(selectedProduct.product.total_revenue)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Units Sold</span>
                    <span className="text-sm font-bold text-[#E8EAE6]">
                      {formatNumber(selectedProduct.product.total_quantity)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Orders</span>
                    <span className="text-sm font-bold text-[#E8EAE6]">
                      {formatNumber(selectedProduct.product.order_count)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.05]">
                    <span className="text-[10px] text-[#929B95] block">Returns</span>
                    <span className="text-sm font-bold text-red-400">
                      {selectedProduct.product.return_count}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-[#929B95] mb-2">Recent Order Transactions</h4>
                  <div className="overflow-x-auto max-h-48 border border-white/[0.06] rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#151819] text-[#929B95]">
                        <tr>
                          <th className="p-2 font-medium">Invoice #</th>
                          <th className="p-2 font-medium">Date</th>
                          <th className="p-2 font-medium text-right">Qty</th>
                          <th className="p-2 font-medium text-right">Price</th>
                          <th className="p-2 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.04]">
                        {selectedProduct.recent_transactions?.map((t: any, i: number) => (
                          <tr key={i} className="hover:bg-white/[0.02]">
                            <td className="p-2 font-mono text-[#E8EAE6]">{t.invoice_no}</td>
                            <td className="p-2 text-[#929B95]">{t.date}</td>
                            <td className="p-2 text-right text-[#929B95]">{t.quantity}</td>
                            <td className="p-2 text-right text-[#929B95]">{formatCurrency(t.unit_price)}</td>
                            <td className="p-2 text-right font-semibold text-[#10B981]">{formatCurrency(t.line_total)}</td>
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
