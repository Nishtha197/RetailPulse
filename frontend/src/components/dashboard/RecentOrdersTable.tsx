import React from 'react';
import { OrderItem } from '../../types';
import { Badge } from '../common/Badge';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface RecentOrdersTableProps {
  orders: OrderItem[];
  onViewAll?: () => void;
}

export const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({
  orders,
  onViewAll
}) => {
  return (
    <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-4">
        <div>
          <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Recent Invoices</h3>
          <p className="text-xs text-[#929B95] mt-1">Live stream of validated and cancelled transactions</p>
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-[#10B981] hover:text-[#0ea372] font-semibold hover:underline cursor-pointer"
          >
            View All Invoices &rarr;
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-[#929B95]">
              <th className="pb-3 font-medium">Invoice #</th>
              <th className="pb-3 font-medium">Customer</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Country</th>
              <th className="pb-3 font-medium text-right">Units</th>
              <th className="pb-3 font-medium text-right">Total Amount</th>
              <th className="pb-3 font-medium text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {orders.map((o) => (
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
                <td className="py-3 text-right font-semibold text-[#10B981]">
                  {formatCurrency(o.revenue)}
                </td>
                <td className="py-3 text-center">
                  <Badge variant={o.is_cancelled ? 'danger' : 'emerald'}>
                    {o.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
