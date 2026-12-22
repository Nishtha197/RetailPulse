import React, { useState, useEffect } from 'react';
import { Lightbulb, TrendingUp, Users, Package, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { apiClient } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { Badge } from '../components/common/Badge';
import { InsightCard, BusinessInsightsResponse } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatters';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Sales: TrendingUp,
  Product: Package,
  Customer: Users,
  Operations: AlertTriangle,
};

export const BusinessInsights: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [insightsData, setInsightsData] = useState<BusinessInsightsResponse | null>(null);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const res = await apiClient.getInsights();
      setInsightsData(res);
    } catch (err) {
      console.error("Failed to load business insights:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  if (loading) return <LoadingSpinner label="Synthesizing commercial telemetry & statistical models..." />;
  if (!insightsData || insightsData.insights.length === 0 || insightsData.insights[0].id === 'no_data') {
    return <EmptyState onDatasetLoaded={loadInsights} />;
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#10B981] mb-1">
            <Lightbulb className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Automated Intelligence Engine</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-[#E8EAE6]">
            Evidence-Based Strategic Insights
          </h2>
          <p className="text-xs text-[#929B95] mt-1">
            Grounded mathematical evaluations derived strictly from {insightsData.dataset_period} transactions. Zero hallucinated metrics.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-[#151819] border border-white/[0.08] text-xs text-[#929B95] shrink-0">
          Generated: <span className="text-[#E8EAE6] font-mono">{insightsData.generated_at}</span>
        </div>
      </div>

      {/* Summary KPI Highlights */}
      {insightsData.summary_stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#1B1F20] border border-white/[0.06] text-center">
            <span className="text-[10px] text-[#929B95] block">Evaluated Sales</span>
            <span className="text-lg font-bold font-heading text-[#10B981]">
              {formatCurrency(insightsData.summary_stats.total_revenue)}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#1B1F20] border border-white/[0.06] text-center">
            <span className="text-[10px] text-[#929B95] block">Active Customer Cohort</span>
            <span className="text-lg font-bold font-heading text-[#E8EAE6]">
              {formatNumber(insightsData.summary_stats.total_customers)}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#1B1F20] border border-white/[0.06] text-center">
            <span className="text-[10px] text-[#929B95] block">Invoiced Orders</span>
            <span className="text-lg font-bold font-heading text-[#E8EAE6]">
              {formatNumber(insightsData.summary_stats.total_orders)}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#1B1F20] border border-white/[0.06] text-center">
            <span className="text-[10px] text-[#929B95] block">Dispute / Cancel Rate</span>
            <span className="text-lg font-bold font-heading text-red-400">
              {insightsData.summary_stats.cancellation_rate}%
            </span>
          </div>
        </div>
      )}

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insightsData.insights.map((ins: InsightCard) => {
          const Icon = CATEGORY_ICONS[ins.category] || Lightbulb;
          const isWarning = ins.type === 'warning';
          const isActionable = ins.type === 'actionable';

          return (
            <div
              key={ins.id}
              className={`p-6 rounded-2xl bg-[#1B1F20] border transition-all duration-300 shadow-xl flex flex-col justify-between ${
                isWarning
                  ? 'border-red-500/30 hover:border-red-500/50'
                  : isActionable
                  ? 'border-[#E5A84B]/30 hover:border-[#E5A84B]/50'
                  : 'border-white/[0.08] hover:border-[#10B981]/30'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                        isWarning
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : isActionable
                          ? 'bg-[#E5A84B]/10 text-[#E5A84B] border-[#E5A84B]/20'
                          : 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-[#929B95] uppercase tracking-wider">
                      {ins.category} Intelligence
                    </span>
                  </div>

                  <Badge
                    variant={
                      isWarning
                        ? 'danger'
                        : isActionable
                        ? 'amber'
                        : 'emerald'
                    }
                  >
                    {ins.metric}
                  </Badge>
                </div>

                <h3 className="text-base font-bold font-heading text-[#E8EAE6] mb-2">
                  {ins.title}
                </h3>
                <p className="text-xs text-[#929B95] leading-relaxed mb-4">
                  {ins.explanation}
                </p>
              </div>

              {ins.recommendation && (
                <div className="pt-3 border-t border-white/[0.05] flex items-start space-x-2 text-xs">
                  <ArrowRight className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                  <p className="text-[#E8EAE6] font-medium leading-normal">
                    <span className="text-[#10B981] font-semibold">Strategic Action: </span>
                    {ins.recommendation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
