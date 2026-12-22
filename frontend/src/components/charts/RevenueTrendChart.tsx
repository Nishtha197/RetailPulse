import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { TimeSeriesPoint } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface RevenueTrendChartProps {
  data: TimeSeriesPoint[];
  timeframe: 'daily' | 'weekly' | 'monthly';
  onTimeframeChange?: (t: 'daily' | 'weekly' | 'monthly') => void;
  title?: string;
  subtitle?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as TimeSeriesPoint;
    return (
      <div className="bg-[#1B1F20] border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-xs font-semibold text-[#929B95] mb-2">{label}</p>
        <div className="space-y-1">
          <p className="text-sm font-bold text-[#10B981] flex items-center justify-between space-x-4">
            <span className="text-xs text-[#929B95]">Revenue:</span>
            <span>{formatCurrency(data.revenue)}</span>
          </p>
          <p className="text-sm font-semibold text-[#E5A84B] flex items-center justify-between space-x-4">
            <span className="text-xs text-[#929B95]">Orders:</span>
            <span>{formatNumber(data.orders)}</span>
          </p>
          <p className="text-sm font-medium text-[#A3B18A] flex items-center justify-between space-x-4">
            <span className="text-xs text-[#929B95]">Units:</span>
            <span>{formatNumber(data.quantity)}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({
  data,
  timeframe,
  onTimeframeChange,
  title = "Revenue Performance Over Time",
  subtitle = "Aggregated sales turnover and order volume distribution"
}) => {
  return (
    <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/[0.06] mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold font-heading text-[#E8EAE6]">{title}</h3>
          <p className="text-xs text-[#929B95] mt-1">{subtitle}</p>
        </div>

        {onTimeframeChange && (
          <div className="flex items-center space-x-1 p-1 bg-[#151819] border border-white/[0.06] rounded-xl self-start sm:self-auto">
            {(['daily', 'weekly', 'monthly'] as const).map((t) => (
              <button
                key={t}
                onClick={() => onTimeframeChange(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200 cursor-pointer ${
                  timeframe === t
                    ? 'bg-[#10B981] text-[#111315] shadow-md shadow-[#10B981]/20'
                    : 'text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/5'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="w-full h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#929B95"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255, 255, 255, 0.08)' }}
              tickMargin={8}
            />
            <YAxis
              stroke="#929B95"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatCurrency(v)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#10B981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#emeraldGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
