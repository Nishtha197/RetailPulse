import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Server, Database, Code, ExternalLink, ShieldCheck, RefreshCw } from 'lucide-react';
import { apiClient } from '../services/api';
import { Badge } from '../components/common/Badge';

export const Settings: React.FC = () => {
  const [health, setHealth] = useState<any>(null);
  const [status, setStatus] = useState<any>(null);
  const [checking, setChecking] = useState(false);

  const checkConnectivity = async () => {
    try {
      setChecking(true);
      const [healthRes, statusRes] = await Promise.all([
        apiClient.getHealth(),
        apiClient.getStatus()
      ]);
      setHealth(healthRes);
      setStatus(statusRes);
    } catch (err) {
      console.error("Connectivity check failed:", err);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkConnectivity();
  }, []);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-bold font-heading text-[#E8EAE6]">Platform Architecture & System Settings</h2>
        <p className="text-xs text-[#929B95] mt-1">
          Technical specifications, academic dataset attribution, database pragmas, and runtime status.
        </p>
      </div>

      {/* API & Backend Health Card */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#E8EAE6]">Backend API & Database Runtime</h3>
              <p className="text-xs text-[#929B95]">FastAPI + SQLAlchemy + SQLite Engine</p>
            </div>
          </div>
          <button
            onClick={checkConnectivity}
            disabled={checking}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#151819] border border-white/[0.08] text-xs text-[#E8EAE6] hover:bg-white/5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin text-[#10B981]' : ''}`} />
            <span>Check Health</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[#929B95] block mb-1">API Status</span>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="font-semibold text-[#E8EAE6] capitalize">{health?.status || 'Active'}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[#929B95] block mb-1">Database Engine</span>
            <span className="font-semibold text-[#E8EAE6]">SQLite 3 (WAL Mode Enabled)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[#929B95] block mb-1">Active Dataset Records</span>
            <span className="font-semibold text-[#10B981] font-mono">
              {status?.total_records ? `${status.total_records.toLocaleString()} rows` : 'None'}
            </span>
          </div>
        </div>
      </div>

      {/* Dataset Attribution Card */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl space-y-4">
        <div className="flex items-center space-x-3 pb-4 border-b border-white/[0.06]">
          <div className="w-9 h-9 rounded-xl bg-[#E5A84B]/15 text-[#E5A84B] flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#E8EAE6]">Dataset Attribution & Academic Source</h3>
            <p className="text-xs text-[#929B95]">UCI Machine Learning Repository Citation</p>
          </div>
        </div>

        <div className="text-xs text-[#929B95] space-y-3 leading-relaxed">
          <p>
            RetailPulse analyzes transaction data from the internationally recognized <span className="text-[#E8EAE6] font-semibold">Online Retail II / Online Retail</span> dataset maintained by the UC Irvine Machine Learning Repository.
          </p>

          <div className="p-3.5 rounded-xl bg-[#151819] border border-white/[0.05] font-mono text-[11px] text-[#A3B18A]">
            Daqing Chen, Sai Liang Sain, and Kun Guo, "Data mining for the online retail industry: A case study of RFM model-based customer segmentation using data mining", Journal of Database Marketing and Customer Strategy Management, Vol. 19, No. 3, pp. 197-208, 2012.
          </div>

          <div className="flex items-center space-x-4 pt-2">
            <a
              href="https://archive.ics.uci.edu/dataset/352/online+retail"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1.5 text-[#10B981] hover:underline font-semibold"
            >
              <span>UCI Online Retail Repository</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Technical Stack Specifications */}
      <div className="p-6 rounded-2xl bg-[#1B1F20] border border-white/[0.08] shadow-xl space-y-4">
        <div className="flex items-center space-x-3 pb-4 border-b border-white/[0.06]">
          <div className="w-9 h-9 rounded-xl bg-[#A3B18A]/15 text-[#A3B18A] flex items-center justify-center">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#E8EAE6]">Architecture & Technology Stack</h3>
            <p className="text-xs text-[#929B95]">Full-stack engineering stack specifications</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Frontend</span>
            <span className="font-semibold text-[#E8EAE6]">React 19 + TypeScript</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Styling</span>
            <span className="font-semibold text-[#E8EAE6]">Tailwind CSS v4</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Visualization</span>
            <span className="font-semibold text-[#E8EAE6]">Recharts + Framer Motion</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Backend Framework</span>
            <span className="font-semibold text-[#E8EAE6]">FastAPI (Python 3.12)</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Data Processing</span>
            <span className="font-semibold text-[#E8EAE6]">Pandas + NumPy</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">ORM & Storage</span>
            <span className="font-semibold text-[#E8EAE6]">SQLAlchemy 2.0 + SQLite</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Validation</span>
            <span className="font-semibold text-[#E8EAE6]">Pydantic v2</span>
          </div>
          <div className="p-3 rounded-xl bg-[#151819] border border-white/[0.04]">
            <span className="text-[10px] text-[#929B95] block">Currency Standard</span>
            <span className="font-semibold text-[#E8EAE6]">GBP (£) Online Retail</span>
          </div>
        </div>
      </div>
    </div>
  );
};
