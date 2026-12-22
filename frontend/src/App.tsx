import React, { useState, useEffect } from 'react';
import { Layout } from './components/layout/Layout';
import { PageId } from './components/layout/Sidebar';
import { Overview } from './pages/Overview';
import { SalesAnalytics } from './pages/SalesAnalytics';
import { Products } from './pages/Products';
import { Customers } from './pages/Customers';
import { Orders } from './pages/Orders';
import { DataManagement } from './pages/DataManagement';
import { BusinessInsights } from './pages/BusinessInsights';
import { Settings } from './pages/Settings';
import { apiClient } from './services/api';
import { DatasetStatus } from './types';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageId>('overview');
  const [datasetStatus, setDatasetStatus] = useState<DatasetStatus | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backendOffline, setBackendOffline] = useState(false);

  const fetchStatus = async () => {
    try {
      const status = await apiClient.getStatus();
      setDatasetStatus(status);
      setBackendOffline(false);
    } catch (err) {
      console.error("Failed to fetch dataset status:", err);
      setBackendOffline(true);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [refreshTrigger]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshTrigger((prev) => prev + 1);
    await fetchStatus();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleLoadSample = async () => {
    try {
      setIsRefreshing(true);
      await apiClient.loadSampleDataset();
      await fetchStatus();
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to load sample dataset:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const pageHeaders: Record<PageId, { title: string; subtitle: string }> = {
    overview: {
      title: 'Executive Intelligence Overview',
      subtitle: 'Real-time telemetry, core business KPIs, and commercial trajectory'
    },
    sales: {
      title: 'Sales & Revenue Analytics',
      subtitle: 'Granular time-series trends, MoM comparisons, and geographic performance'
    },
    products: {
      title: 'Product Catalog Performance',
      subtitle: 'SKU velocity, volume movers, revenue drivers, and item transaction audit'
    },
    customers: {
      title: 'Customer Intelligence & RFM',
      subtitle: 'Recency-Frequency-Monetary segmentation and cohort lifetime analysis'
    },
    orders: {
      title: 'Order Processing & Invoice Audit',
      subtitle: 'Invoicing health, basket sizes, cancellation tracking, and line items'
    },
    data: {
      title: 'Data Ingestion & Pipeline Cleaning',
      subtitle: 'Ingest UCI Online Retail CSV/Excel files and verify cleaning reports'
    },
    insights: {
      title: 'Evidence-Based Strategic Insights',
      subtitle: 'Data-driven commercial evaluations with zero hallucinated figures'
    },
    settings: {
      title: 'Platform Architecture & Settings',
      subtitle: 'Academic dataset attribution, SQLite configuration, and technology stack'
    }
  };

  return (
    <Layout
      currentPage={currentPage}
      onPageChange={setCurrentPage}
      datasetStatus={datasetStatus}
      onRefresh={handleRefresh}
      onLoadSample={handleLoadSample}
      pageTitle={pageHeaders[currentPage].title}
      pageSubtitle={pageHeaders[currentPage].subtitle}
      isRefreshing={isRefreshing}
      backendOffline={backendOffline}
    >
      {currentPage === 'overview' && (
        <Overview
          onNavigate={setCurrentPage}
          onRefreshTrigger={refreshTrigger}
        />
      )}
      {currentPage === 'sales' && <SalesAnalytics />}
      {currentPage === 'products' && <Products />}
      {currentPage === 'customers' && <Customers />}
      {currentPage === 'orders' && <Orders />}
      {currentPage === 'data' && (
        <DataManagement onDatasetStatusChange={handleRefresh} />
      )}
      {currentPage === 'insights' && <BusinessInsights />}
      {currentPage === 'settings' && <Settings />}
    </Layout>
  );
};

export default App;
