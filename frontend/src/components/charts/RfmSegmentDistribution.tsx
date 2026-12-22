import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip
} from 'recharts';
import { CustomerSegmentSummary } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface RfmSegmentDistributionProps {
  segments: CustomerSegmentSummary[];
}

const SEGMENT_COLORS: Record<string, string> = {
  'Champions': '#10B981',         // Emerald
  'Loyal Customers': '#A3B18A',   // Sage
  'Potential Loyalists': '#E5A84B', // Warm Amber
  'New Customers': '#34D399',      // Light Mint
  'Promising': '#84CC16',          // Lime muted
  'At Risk': '#F59E0B',            // Deep Amber/Orange
  'Hibernating': '#64748B',        // Slate
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload as CustomerSegmentSummary;
    return (
      <div className="bg-[#1B1F20] border border-white/10 p-3 rounded-xl shadow-2xl">
        <p className="text-xs font-bold text-[#E8EAE6] mb-1">{item.segment}</p>
        <p className="text-sm font-bold text-[#10B981]">{formatCurrency(item.total_revenue)}</p>
        <p className="text-xs text-[#929B95] mt-1">
          {formatNumber(item.customer_count)} customers ({item.pct_of_customers}%)
        </p>
        <p className="text-xs text-[#929B95]">
          Avg Spend: {formatCurrency(item.avg_spend_per_customer)}
        </p>
      </div>
    );
  }
  return null;
};

export const RfmSegmentDistribution: React.FC<RfmSegmentDistributionProps> = ({ segments }) => {
  return (
    <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl flex flex-col justify-between">
      <div className="pb-4 border-b border-white/[0.06] mb-4">
        <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Customer RFM Segmentation</h3>
        <p className="text-xs text-[#929B95] mt-1">Behavioral clustering by Recency, Frequency & Spend</p>
      </div>

      <div className="w-full h-56 relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomTooltip />} />
            <Pie
              data={segments}
              dataKey="customer_count"
              nameKey="segment"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
            >
              {segments.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={SEGMENT_COLORS[entry.segment] || '#94A3B8'}
                  stroke="#1B1F20"
                  strokeWidth={2}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/[0.06] mt-2">
        {segments.slice(0, 6).map((s) => (
          <div key={s.segment} className="flex items-center space-x-2 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: SEGMENT_COLORS[s.segment] || '#94A3B8' }}
            />
            <span className="text-[#929B95] truncate">{s.segment}</span>
            <span className="text-[#E8EAE6] font-semibold ml-auto">{s.pct_of_customers}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
