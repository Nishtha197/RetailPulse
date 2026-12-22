import React, { useState } from 'react';
import { Database, Upload, Sparkles, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../../services/api';

interface EmptyStateProps {
  onDatasetLoaded?: () => void;
  title?: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  onDatasetLoaded,
  title = "No Dataset Ingested",
  description = "RetailPulse requires the UCI Online Retail dataset (or any compatible CSV/XLSX file) to generate real calculations, charts, and customer RFM models."
}) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoadSample = async () => {
    try {
      setLoading(true);
      setError(null);
      await apiClient.loadSampleDataset();
      setSuccess(true);
      setTimeout(() => {
        if (onDatasetLoaded) onDatasetLoaded();
      }, 800);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 
        (err?.code === 'ERR_NETWORK' || !err?.response
          ? 'Cannot reach backend server on http://127.0.0.1:8000. Please start the backend by running run_backend.bat.'
          : 'Failed to load sample dataset.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-[#1B1F20] border border-white/10 rounded-2xl max-w-2xl mx-auto my-12 shadow-2xl">
      <div className="w-16 h-16 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center mb-6 text-[#10B981]">
        <Database className="w-8 h-8" />
      </div>

      <h3 className="text-2xl font-bold font-heading text-[#E8EAE6] mb-3">
        {title}
      </h3>
      <p className="text-[#929B95] text-sm leading-relaxed max-w-md mb-8">
        {description}
      </p>

      {error && (
        <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg max-w-md">
          {error}
        </div>
      )}

      {success ? (
        <div className="flex items-center space-x-2 text-[#10B981] font-semibold text-sm">
          <CheckCircle2 className="w-5 h-5" />
          <span>Dataset Loaded Successfully! Refreshing...</span>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={handleLoadSample}
            disabled={loading}
            className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#10B981] hover:bg-[#0ea372] text-[#111315] font-semibold text-sm transition-all shadow-lg shadow-[#10B981]/20 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? "Ingesting Sample..." : "Load 10k Sample UCI Dataset"}</span>
          </button>
          
          <span className="text-xs text-[#929B95]">or upload via Data Management</span>
        </div>
      )}
    </div>
  );
};
