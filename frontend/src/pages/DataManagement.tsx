import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Database, Sparkles, Trash2, ArrowRight } from 'lucide-react';
import { apiClient } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface DataManagementProps {
  onDatasetStatusChange?: () => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({ onDatasetStatusChange }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [cleaningReport, setCleaningReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentStatus, setCurrentStatus] = useState<any>(null);

  const fetchStatus = async () => {
    try {
      const res = await apiClient.getCleaningReport();
      setCurrentStatus(res);
    } catch (err) {
      console.error("Failed to fetch dataset report:", err);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setSuccessMessage(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const res = await apiClient.uploadFile(file);
      setCleaningReport(res.report);
      setSuccessMessage("Dataset uploaded and processed successfully!");
      fetchStatus();
      if (onDatasetStatusChange) onDatasetStatusChange();
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Upload or data cleaning failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSample = async () => {
    try {
      setLoadingSample(true);
      setError(null);
      const res = await apiClient.loadSampleDataset();
      setCleaningReport(res.report);
      setSuccessMessage("Sample UCI Online Retail dataset loaded and processed successfully!");
      fetchStatus();
      if (onDatasetStatusChange) onDatasetStatusChange();
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to load sample dataset.");
    } finally {
      setLoadingSample(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Are you sure you want to clear the database? All ingested transactions will be deleted.")) {
      return;
    }
    try {
      await apiClient.resetDataset();
      setCleaningReport(null);
      setFile(null);
      setCurrentStatus(null);
      setSuccessMessage("Database reset successfully.");
      fetchStatus();
      if (onDatasetStatusChange) onDatasetStatusChange();
    } catch (err: any) {
      setError("Failed to reset database.");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold font-heading text-[#E8EAE6]">Dataset Ingestion & Pipeline Management</h2>
        <p className="text-xs text-[#929B95] mt-1">
          Ingest raw UCI Online Retail transactions via CSV/XLSX, execute automated data cleaning, and inspect the validation audit report.
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] text-xs flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Dual Upload / 1-Click Load Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Custom File Upload Box */}
        <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#E8EAE6]">Custom Dataset Ingestion</h3>
                <p className="text-[11px] text-[#929B95]">Supports standard .csv and .xlsx spreadsheets</p>
              </div>
            </div>

            <div className="border-2 border-dashed border-white/10 hover:border-[#10B981]/40 rounded-xl p-6 text-center transition-colors bg-[#151819]">
              <input
                type="file"
                id="file-upload"
                accept=".csv, .xlsx, .xls"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                <FileText className="w-8 h-8 text-[#929B95] mx-auto mb-2" />
                <span className="text-xs font-semibold text-[#E8EAE6] block">
                  {file ? file.name : "Choose CSV or XLSX File"}
                </span>
                <span className="text-[10px] text-[#929B95] block mt-1">
                  Drag and drop or click to browse
                </span>
              </label>
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#0ea372] text-[#111315] font-bold text-xs transition-all shadow-md shadow-[#10B981]/20 disabled:opacity-40 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{uploading ? "Cleaning & Storing Data..." : "Process & Ingest File"}</span>
          </button>
        </div>

        {/* 1-Click Sample Loader */}
        <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#E5A84B]/15 text-[#E5A84B] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#E8EAE6]">Instant Demo Benchmark</h3>
                <p className="text-[11px] text-[#929B95]">Built-in UCI Online Retail dataset simulator</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#151819] border border-white/[0.05] space-y-2 text-xs text-[#929B95]">
              <p className="text-[#E8EAE6] font-medium">Included in Demo Package:</p>
              <ul className="list-disc pl-4 space-y-1 text-[11px]">
                <li>10,000+ realistic transaction rows</li>
                <li>Authentic UK/European SKU catalog items</li>
                <li>Actual cancellations ('C' invoices) and returns</li>
                <li>18% unassigned CustomerIDs (reflects UCI reality)</li>
                <li>Full 12-month calendar span (2010-2011)</li>
              </ul>
            </div>
          </div>

          <button
            onClick={handleLoadSample}
            disabled={loadingSample}
            className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-[#E5A84B] hover:bg-[#d99b3e] text-[#111315] font-bold text-xs transition-all shadow-md shadow-[#E5A84B]/20 disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loadingSample ? "Generating & Ingesting..." : "Load 10k Sample Dataset"}</span>
          </button>
        </div>
      </div>

      {/* Ingestion Report & Schema Audit */}
      {(cleaningReport || currentStatus?.is_loaded) && (
        <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div>
              <h3 className="text-base font-bold font-heading text-[#E8EAE6]">Data Pipeline Cleaning Audit</h3>
              <p className="text-xs text-[#929B95] mt-0.5">
                Ingested File: <span className="text-[#10B981] font-mono">{cleaningReport?.filename || currentStatus?.filename}</span>
              </p>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Database</span>
            </button>
          </div>

          {/* Audit Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
              <span className="text-[10px] text-[#929B95] block">Total Ingested Rows</span>
              <span className="text-base font-bold font-heading text-[#E8EAE6]">
                {formatNumber(cleaningReport?.total_raw_rows || currentStatus?.total_raw_rows)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
              <span className="text-[10px] text-[#929B95] block">Valid Sales Rows</span>
              <span className="text-base font-bold font-heading text-[#10B981]">
                {formatNumber(cleaningReport?.valid_sales_rows || currentStatus?.valid_sales_rows)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
              <span className="text-[10px] text-[#929B95] block">Cancellations / Returns</span>
              <span className="text-base font-bold font-heading text-red-400">
                {formatNumber(cleaningReport?.cancellation_rows || currentStatus?.cancellation_rows)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
              <span className="text-[10px] text-[#929B95] block">Duplicates Cleared</span>
              <span className="text-base font-bold font-heading text-[#E5A84B]">
                {formatNumber(cleaningReport?.duplicate_rows_removed || currentStatus?.duplicate_rows_removed)}
              </span>
            </div>
          </div>

          {/* Sample Data Table Preview */}
          {cleaningReport?.sample_preview && (
            <div>
              <h4 className="text-xs font-semibold text-[#929B95] mb-2">Ingestion Sample Records Preview</h4>
              <div className="overflow-x-auto border border-white/[0.06] rounded-xl max-h-52">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#151819] text-[#929B95]">
                    <tr>
                      <th className="p-2 font-medium">Invoice #</th>
                      <th className="p-2 font-medium">SKU</th>
                      <th className="p-2 font-medium">Description</th>
                      <th className="p-2 font-medium text-right">Qty</th>
                      <th className="p-2 font-medium text-right">Price</th>
                      <th className="p-2 font-medium">Customer</th>
                      <th className="p-2 font-medium">Country</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {cleaningReport.sample_preview.map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="p-2 font-mono text-[#E8EAE6]">{row.InvoiceNo}</td>
                        <td className="p-2 font-mono text-[#E5A84B]">{row.StockCode}</td>
                        <td className="p-2 text-[#E8EAE6] max-w-xs truncate">{row.Description}</td>
                        <td className="p-2 text-right text-[#929B95]">{row.Quantity}</td>
                        <td className="p-2 text-right text-[#929B95]">{formatCurrency(row.UnitPrice)}</td>
                        <td className="p-2 text-[#929B95]">{row.CustomerID || 'None'}</td>
                        <td className="p-2 text-[#929B95]">{row.Country}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
