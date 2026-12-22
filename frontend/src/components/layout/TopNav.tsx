import React from 'react';
import { Search, Bell, Database, Sparkles, RefreshCw } from 'lucide-react';
import { DatasetStatus } from '../../types';

interface TopNavProps {
  pageTitle: string;
  pageSubtitle?: string;
  datasetStatus: DatasetStatus | null;
  onRefresh?: () => void;
  onLoadSample?: () => void;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  isRefreshing?: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  pageTitle,
  pageSubtitle,
  datasetStatus,
  onRefresh,
  onLoadSample,
  searchTerm = '',
  onSearchChange,
  isRefreshing = false
}) => {
  return (
    <header className="h-16 bg-[#111315]/80 backdrop-blur-md border-b border-white/[0.08] px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Page Title & Subtitle */}
      <div>
        <h1 className="text-lg font-bold font-heading text-[#E8EAE6] tracking-tight">
          {pageTitle}
        </h1>
        {pageSubtitle && (
          <p className="text-xs text-[#929B95] hidden sm:block -mt-0.5">
            {pageSubtitle}
          </p>
        )}
      </div>

      {/* Right Controls: Search, Dataset Status, Refresh, Avatar */}
      <div className="flex items-center space-x-3">
        {/* Global Search */}
        {onSearchChange && (
          <div className="relative hidden md:block w-48 lg:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#929B95]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search SKU, customer, invoice..."
              className="w-full bg-[#1B1F20] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#E8EAE6] placeholder-[#929B95] focus:outline-none focus:border-[#10B981]/50 focus:ring-1 focus:ring-[#10B981]/50 transition-all"
            />
          </div>
        )}

        {/* Dataset Status Indicator */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[#1B1F20] border border-white/[0.08]">
          <span
            className={`w-2 h-2 rounded-full ${
              datasetStatus?.is_loaded
                ? 'bg-[#10B981] animate-pulse shadow-sm shadow-[#10B981]'
                : 'bg-[#E5A84B]'
            }`}
          />
          <span className="text-xs font-medium text-[#E8EAE6] hidden sm:inline">
            {datasetStatus?.is_loaded
              ? `Dataset: ${datasetStatus.total_records.toLocaleString()} rows`
              : 'No Dataset Loaded'}
          </span>
        </div>

        {/* Quick Sample Button if not loaded */}
        {!datasetStatus?.is_loaded && onLoadSample && (
          <button
            onClick={onLoadSample}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#0ea372] text-[#111315] font-semibold text-xs transition-all shadow-md shadow-[#10B981]/20 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load Sample</span>
          </button>
        )}

        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-[#1B1F20] border border-white/[0.08] text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/5 transition-all cursor-pointer disabled:opacity-50"
            title="Refresh analytics data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#10B981]' : ''}`} />
          </button>
        )}

        {/* Notification Bell */}
        <div className="relative">
          <button className="p-2 rounded-xl bg-[#1B1F20] border border-white/[0.08] text-[#929B95] hover:text-[#E8EAE6] transition-all cursor-pointer">
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#10B981]" />
        </div>
      </div>
    </header>
  );
};
