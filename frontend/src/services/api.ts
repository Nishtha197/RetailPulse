import axios from 'axios';
import {
  DatasetStatus,
  DashboardKpis,
  RevenueTrendResponse,
  ProductAnalyticsResponse,
  CustomerAnalyticsResponse,
  OrderAnalyticsResponse,
  CountryRevenueItem,
  BusinessInsightsResponse
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

export const apiClient = {
  // Status & Health
  async getStatus(): Promise<DatasetStatus> {
    const res = await api.get<DatasetStatus>('/dashboard/status');
    return res.data;
  },

  async getHealth(): Promise<{ status: string; service: string }> {
    const res = await api.get('/health');
    return res.data;
  },

  // Dashboard Overview & KPIs
  async getDashboardOverview(): Promise<any> {
    const res = await api.get('/dashboard/overview');
    return res.data;
  },

  async getKpis(startDate?: string, endDate?: string): Promise<DashboardKpis> {
    const params: any = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const res = await api.get<DashboardKpis>('/dashboard/kpis', { params });
    return res.data;
  },

  // Sales Analytics
  async getSalesTrends(timeframe: 'daily' | 'weekly' | 'monthly' = 'monthly', startDate?: string, endDate?: string): Promise<RevenueTrendResponse> {
    const params: any = { timeframe };
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const res = await api.get<RevenueTrendResponse>('/sales/trends', { params });
    return res.data;
  },

  async getCountryRevenue(limit: number = 10): Promise<CountryRevenueItem[]> {
    const res = await api.get<CountryRevenueItem[]>('/sales/country-revenue', { params: { limit } });
    return res.data;
  },

  async getMonthlyComparison(): Promise<any[]> {
    const res = await api.get<any[]>('/sales/monthly-comparison');
    return res.data;
  },

  // Product Analytics
  async getProducts(limit: number = 10): Promise<ProductAnalyticsResponse> {
    const res = await api.get<ProductAnalyticsResponse>('/products', { params: { limit } });
    return res.data;
  },

  async listProducts(params: { search?: string; sort_by?: string; sort_order?: string; page?: number; page_size?: number }): Promise<any> {
    const res = await api.get('/products/list', { params });
    return res.data;
  },

  async getProductDetail(stockCode: string): Promise<any> {
    const res = await api.get(`/products/${encodeURIComponent(stockCode)}`);
    return res.data;
  },

  // Customer Analytics
  async getCustomers(limit: number = 50): Promise<CustomerAnalyticsResponse> {
    const res = await api.get<CustomerAnalyticsResponse>('/customers', { params: { limit } });
    return res.data;
  },

  async listCustomers(params: { segment?: string; search?: string; sort_by?: string; sort_order?: string; page?: number; page_size?: number }): Promise<any> {
    const res = await api.get('/customers/list', { params });
    return res.data;
  },

  async getCustomerProfile(customerId: string): Promise<any> {
    const res = await api.get(`/customers/${encodeURIComponent(customerId)}`);
    return res.data;
  },

  // Order Analytics
  async getOrders(limit: number = 20): Promise<OrderAnalyticsResponse> {
    const res = await api.get<OrderAnalyticsResponse>('/orders', { params: { limit } });
    return res.data;
  },

  async listOrders(params: { status?: string; search?: string; page?: number; page_size?: number }): Promise<any> {
    const res = await api.get('/orders/list', { params });
    return res.data;
  },

  async getOrderDetail(invoiceNo: string): Promise<any> {
    const res = await api.get(`/orders/${encodeURIComponent(invoiceNo)}`);
    return res.data;
  },

  // Insights
  async getInsights(): Promise<BusinessInsightsResponse> {
    const res = await api.get<BusinessInsightsResponse>('/insights');
    return res.data;
  },

  // Upload & Data Management
  async uploadFile(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/upload/file', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async loadSampleDataset(): Promise<any> {
    const res = await api.post('/upload/load-sample');
    return res.data;
  },

  async getCleaningReport(): Promise<any> {
    const res = await api.get('/upload/report');
    return res.data;
  },

  async resetDataset(): Promise<any> {
    const res = await api.delete('/upload/reset');
    return res.data;
  }
};
