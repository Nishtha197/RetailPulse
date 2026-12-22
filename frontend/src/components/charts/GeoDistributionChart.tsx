import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { CountryRevenueItem } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface GeoDistributionChartProps {
  data: CountryRevenueItem[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload as CountryRevenueItem;
    return (
      <div className="bg-[#1B1F20] border border-white/10 p-3 rounded-xl shadow-2xl">
        <p className="text-xs font-bold text-[#E8EAE6] mb-1">{item.country}</p>
        <p className="text-sm font-bold text-[#10B981]">{formatCurrency(item.revenue)}</p>
        <p className="text-xs text-[#929B95] mt-1">
          Market Share: <span className="text-[#E5A84B] font-semibold">{item.revenue_share_pct}%</span>
        </p>
        <p className="text-xs text-[#929B95]">
          Orders: {formatNumber(item.order_count)} | Buyers: {formatNumber(item.customer_count)}
        </p>
      </div>
    );
  }
  return null;
};

export const GeoDistributionChart: React.FC<GeoDistributionChartProps> = ({ data }) => {
  return (
    <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
      <div className="pb-4 border-b border-white/[0.06] mb-4">
        <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">Geographic Revenue Distribution</h3>
        <p className="text-xs text-[#929B95] mt-1">Top international and domestic market shares</p>
      </div>

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" horizontal={false} />
            <XAxis
              type="number"
              stroke="#929B95"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatCurrency(v)}
            />
            <YAxis
              type="category"
              dataKey="country"
              stroke="#E8EAE6"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255, 255, 255, 0.08)' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 0 ? '#10B981' : index === 1 ? '#A3B18A' : '#E5A84B'}
                  opacity={index > 2 ? 0.75 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
