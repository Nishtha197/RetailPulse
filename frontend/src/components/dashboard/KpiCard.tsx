import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { KpiMetric } from '../../types';

interface KpiCardProps {
  metric: KpiMetric;
  icon: React.ComponentType<{ className?: string }>;
  accentColor?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  metric,
  icon: Icon,
  accentColor = '#10B981'
}) => {
  const isPositive = metric.trend === 'up';
  const isNegative = metric.trend === 'down';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="relative p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] hover:border-[#10B981]/30 transition-all duration-300 shadow-xl group overflow-hidden"
    >
      {/* Background soft ambient gradient */}
      <div 
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5 blur-3xl pointer-events-none transition-opacity duration-300 group-hover:opacity-10"
        style={{ backgroundColor: accentColor }}
      />

      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-[#929B95] tracking-wide">
          {metric.title}
        </span>
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderColor: 'rgba(255, 255, 255, 0.08)',
            color: accentColor
          }}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-baseline justify-between">
        <div className="text-3xl font-extrabold font-heading text-[#E8EAE6] tracking-tight">
          {metric.formatted_value}
        </div>
      </div>

      {/* Trend comparison indicator */}
      <div className="flex items-center space-x-2 mt-4 pt-3 border-t border-white/[0.04]">
        {metric.change_pct !== null && metric.change_pct !== undefined ? (
          <div
            className={`flex items-center space-x-1 text-xs font-semibold px-2 py-0.5 rounded-md ${
              isPositive
                ? 'text-[#10B981] bg-[#10B981]/10'
                : isNegative
                ? 'text-red-400 bg-red-500/10'
                : 'text-[#929B95] bg-white/5'
            }`}
          >
            {isPositive && <TrendingUp className="w-3.5 h-3.5" />}
            {isNegative && <TrendingDown className="w-3.5 h-3.5" />}
            {!isPositive && !isNegative && <Minus className="w-3.5 h-3.5" />}
            <span>{Math.abs(metric.change_pct)}%</span>
          </div>
        ) : (
          <span className="text-xs text-[#929B95]">Active dataset period</span>
        )}
        <span className="text-xs text-[#929B95]/80">vs preceding cycle</span>
      </div>
    </motion.div>
  );
};
