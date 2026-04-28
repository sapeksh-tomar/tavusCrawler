import React, { useState } from 'react';
import { RefreshCw, Eye, EyeOff } from 'lucide-react';

interface InputPanelProps {
  onCrawl: (config: {
    url: string;
    apiKey: string;
    depth: number;
    maxPages: number;
  }) => void;
  onReset: () => void;
  isLoading: boolean;
  isResultsView: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({ onCrawl, onReset, isLoading, isResultsView }) => {
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [depth, setDepth] = useState(2);
  const [maxPages, setMaxPages] = useState(50);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    // Normalize URL
    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = `https://${finalUrl}`;
    }
    
    onCrawl({ url: finalUrl, apiKey, depth, maxPages });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* API Key */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Tavus API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              placeholder="Paste your v2 API key..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all font-mono pr-10"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors"
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight italic">Required if no server-side key is set.</p>
        </div>

        {/* URL Input */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Target Website
          </label>
          <input
            type="text"
            required
            placeholder="example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Depth */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Depth
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={depth}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 1;
                setDepth(Math.min(Math.max(val, 1), 10));
              }}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
            />
            <p className="text-[10px] text-slate-400 leading-tight italic">Link levels to follow (1-10)</p>
          </div>

          {/* Max Pages */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Max Pages
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={maxPages}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 1;
                setMaxPages(Math.min(Math.max(val, 1), 100));
              }}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
            />
            <p className="text-[10px] text-slate-400 leading-tight italic">Max pages to crawl (1-100)</p>
          </div>
        </div>

        <div className="space-y-3 pt-4">
          <button
            type="submit"
            disabled={isLoading || !url}
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded shadow-lg shadow-teal-600/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:scale-100 flex items-center justify-center gap-2"
          >
            {isLoading ? <RefreshCw size={18} className="animate-spin" /> : (isResultsView ? 'Recrawl Domain' : 'Start Crawl Job')}
          </button>
          
          {isResultsView && (
            <button
              type="button"
              onClick={onReset}
              className="w-full py-2 bg-transparent text-slate-500 font-medium text-sm hover:text-slate-700 transition-colors uppercase tracking-widest text-[10px]"
            >
              Reset Session
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
