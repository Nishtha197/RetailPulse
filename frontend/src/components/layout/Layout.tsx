import React, { useState } from 'react';
import { Sidebar, PageId } from './Sidebar';
import { TopNav } from './TopNav';
import { DatasetStatus } from '../../types';

interface LayoutProps {
  currentPage: PageId;
  onPageChange: (page: PageId) => void;
  datasetStatus: DatasetStatus | null;
  onRefresh?: () => void;
  onLoadSample?: () => void;
  pageTitle: string;
  pageSubtitle?: string;
  children: React.ReactNode;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  isRefreshing?: boolean;
  backendOffline?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  currentPage,
  onPageChange,
  datasetStatus,
  onRefresh,
  onLoadSample,
  pageTitle,
  pageSubtitle,
  children,
  searchTerm,
  onSearchChange,
  isRefreshing,
  backendOffline = false,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#111315] flex text-[#E8EAE6]">
      {/* Sidebar */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={onPageChange}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 min-w-0 ${
          collapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {backendOffline && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-amber-300 gap-2">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
              <span>
                <strong>Backend API Offline:</strong> Vite proxy cannot reach <code className="bg-black/30 px-1.5 py-0.5 rounded text-amber-200">http://127.0.0.1:8000</code>. Please double-click <code className="bg-black/30 px-1.5 py-0.5 rounded text-amber-200">run_backend.bat</code> to start the FastAPI server.
              </span>
            </div>
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-semibold cursor-pointer transition-colors self-start sm:self-auto shrink-0"
              >
                Retry Connection
              </button>
            )}
          </div>
        )}

        <TopNav
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
          datasetStatus={datasetStatus}
          onRefresh={onRefresh}
          onLoadSample={onLoadSample}
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          isRefreshing={isRefreshing}
        />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
