import React from 'react';
import { ProductItem } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface TopProductsTableProps {
  products: ProductItem[];
  onViewAll?: () => void;
}

export const TopProductsTable: React.FC<TopProductsTableProps> = ({
  products,
  onViewAll
}) => {
  return (
    <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-4">
        <div>
          <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Top Performing Products</h3>
          <p className="text-xs text-[#929B95] mt-1">Catalog items ranked by gross sales contribution</p>
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-[#10B981] hover:text-[#0ea372] font-semibold hover:underline cursor-pointer"
          >
            Catalog Analytics &rarr;
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-[#929B95]">
              <th className="pb-3 font-medium">SKU</th>
              <th className="pb-3 font-medium">Description</th>
              <th className="pb-3 font-medium text-right">Units Sold</th>
              <th className="pb-3 font-medium text-right">Orders</th>
              <th className="pb-3 font-medium text-right">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {products.map((p, idx) => (
              <tr key={p.stock_code} className="hover:bg-white/[0.02] transition-colors">
                <td className="py-3 font-mono text-[#E5A84B] font-medium">{p.stock_code}</td>
                <td className="py-3 text-[#E8EAE6] font-medium max-w-xs truncate" title={p.description}>
                  <div className="flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-md bg-white/5 text-[#929B95] flex items-center justify-center text-[10px] font-bold">
                      #{idx + 1}
                    </span>
                    <span className="truncate">{p.description}</span>
                  </div>
                </td>
                <td className="py-3 text-right text-[#929B95]">{formatNumber(p.total_quantity)}</td>
                <td className="py-3 text-right text-[#929B95]">{formatNumber(p.order_count)}</td>
                <td className="py-3 text-right font-semibold text-[#10B981]">
                  {formatCurrency(p.total_revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
