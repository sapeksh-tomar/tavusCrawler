import React from 'react';
import { RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { DocumentResult } from '../types/tavus';

interface CrawlStatusProps {
  status: DocumentResult | null;
  onRefresh: () => void;
  isPolling: boolean;
}

export const CrawlStatus: React.FC<CrawlStatusProps> = ({ status, onRefresh, isPolling }) => {
  if (!status) return null;

  // Safely handle missing or non-string status
  const statusValue = (status.status || 'unknown').toString();
  const statusLabel = statusValue.toUpperCase();

  const getStatusText = (s: string | undefined) => {
    if (!s) return 'Engine Initializing...';
    switch (s.toString().toLowerCase()) {
      case 'ready': return 'Crawl Complete';
      case 'processing': return 'Crawling in Progress';
      case 'error': return 'Crawl Failed';
      default: return 'Engine Initializing...';
    }
  };

  return (
    <header className="border-b border-slate-200 p-8 bg-white shrink-0">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
              statusValue === 'ready' ? 'bg-green-100 text-green-700' : 
              statusValue === 'processing' ? 'bg-teal-100 text-teal-700' : 'bg-red-100 text-red-700'
            }`}>
              Status: {statusLabel}
            </span>
            <span className="text-xs text-slate-400 font-mono">ID: {status.document_id}</span>
          </div>
          <h2 className="text-3xl font-light text-slate-900">{getStatusText(statusValue)}</h2>
          <p className="text-sm text-slate-500">
            Internal Source: <span className="text-teal-600 font-medium">Tavus API Node</span>
          </p>
        </div>

        <div className="flex gap-8 text-right">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">
              {status.results?.total_pages_crawled ? 'Pages Found' : 'Knowledge Units'}
            </p>
            <p className="text-4xl font-light text-slate-800">
              {status.results?.total_pages_crawled || status.segments?.length || 0}
            </p>
          </div>
          <div className="hidden md:block h-12 w-[1px] bg-slate-200 mt-2"></div>
          <div className="hidden md:block">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Live Polling</p>
            <button 
              onClick={onRefresh}
              disabled={isPolling}
              className="text-4xl font-light text-teal-600 hover:text-teal-700 transition-colors flex items-center justify-end gap-2"
            >
              {isPolling ? <RefreshCw size={24} className="animate-spin" /> : 'REFRESH'}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex justify-between mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
          <span>Crawl Indexing Progress</span>
          <span>{statusValue === 'ready' ? '100%' : 'Indexing...'}</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-teal-500"
            initial={{ width: statusValue === 'ready' ? "100%" : "10%" }}
            animate={{ width: statusValue === 'ready' ? "100%" : "90%" }}
            transition={{ duration: statusValue === 'ready' ? 0.5 : 30, ease: "linear" }}
          />
        </div>
      </div>

      <div className="flex gap-8 mt-8">
        <div className="text-[11px] text-slate-400">
          <span className="font-bold uppercase tracking-widest block mb-0.5 text-slate-500">Started</span>
          {new Date(status.created_at).toLocaleString()}
        </div>
        <div className="text-[11px] text-slate-400">
          <span className="font-bold uppercase tracking-widest block mb-0.5 text-slate-500">Last Pulse</span>
          {new Date(status.updated_at).toLocaleString()}
        </div>
      </div>
    </header>
  );
};
