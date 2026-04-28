import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Copy, Check, ChevronDown, ChevronUp, Search, Download } from 'lucide-react';
import { DocumentResult } from '../types/tavus';

interface ResultsViewProps {
  data: DocumentResult;
  onRecrawl: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ data, onRecrawl }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openPages, setOpenPages] = useState<Record<string, boolean>>({});

  if (data.status !== 'ready') return null;

  const hasResults = !!(data.results && data.results.pages && data.results.pages.length > 0);
  const hasSegments = !!(data.segments && data.segments.length > 0);
  
  const filteredPages = hasResults ? data.results!.pages.filter(p => {
    const titleMatch = (p.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const contentMatch = (p.content || '').toLowerCase().includes(searchTerm.toLowerCase());
    return titleMatch || contentMatch;
  }) : [];

  const filteredSegments = hasSegments ? data.segments!.filter(s => 
    (s.content || '').toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  const handleCopy = () => {
    let text = '';
    if (hasResults) {
      text = data.results?.pages.map(p => `Title: ${p.title}\nURL: ${p.url}\n\n${p.content}\n\n---\n`).join('\n') || '';
    } else if (hasSegments) {
      text = data.segments?.map(s => `Segment ID: ${s.segment_id}\n\n${s.content}\n\n---\n`).join('\n') || '';
    }
    
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const togglePage = (idx: number | string) => {
    const key = typeof idx === 'number' ? idx.toString() : idx;
    setOpenPages(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const downloadResults = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tavus-knowledge-export-${data.document_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Knowledge Base Job Details
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowRaw(!showRaw)}
            className={`px-4 py-1.5 transition-all text-xs font-semibold rounded border shadow-sm ${
              showRaw 
                ? 'bg-slate-800 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {showRaw ? 'CLOSE TECHNICAL VIEW' : 'INSPECT RAW API'}
          </button>
          {(hasResults || hasSegments) && (
            <button
              onClick={handleCopy}
              className="px-4 py-1.5 bg-white border border-slate-200 text-xs font-semibold rounded hover:bg-slate-50 text-slate-700 shadow-sm transition-all flex items-center gap-2"
            >
              {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
          <button
            onClick={downloadResults}
            className="px-4 py-1.5 bg-white border border-slate-200 text-xs font-semibold rounded hover:bg-slate-50 text-slate-700 shadow-sm transition-all flex items-center gap-2"
          >
            <Download size={14} />
            EXPORT JSON
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showRaw && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 mb-6 font-mono text-[11px] text-teal-400 shadow-inner overflow-x-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-2">
                <span className="text-slate-500 uppercase tracking-widest font-bold text-[9px]">Engine Response Trace</span>
                <span className="text-teal-600/50 bg-teal-950/30 px-2 py-0.5 rounded">application/json</span>
              </div>
              <pre className="custom-scrollbar">{JSON.stringify(data, null, 2)}</pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!hasResults && !hasSegments ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-8 shadow-sm">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-green-50 transition-all hover:scale-110">
            <Check size={32} />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-2xl font-light text-slate-900">Ingestion Successful</h4>
              <p className="text-sm text-slate-400 font-mono italic">document_id: {data.document_id}</p>
            </div>

            <div className="text-sm text-slate-500 max-w-lg mx-auto space-y-6 leading-relaxed">
              <p className="text-slate-600">
                The content from your target URL has been successfully "Digested" by the Tavus engine. It is now part of the <span className="text-teal-600 font-bold uppercase tracking-tighter text-[11px]">Knowledge Base</span> and ready for use by your AI Personas.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Wait, Where is the text?</p>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Tavus V2 is focused on <span className="font-bold text-slate-700">Indexing</span> rather than raw scraping. The text is stored as granular "Knowledge Units" internally.
                  </p>
                </div>
                <div className="bg-amber-50/50 p-4 rounded-lg border border-amber-100">
                  <p className="text-[10px] font-bold text-amber-600 uppercase mb-2">Technical Note</p>
                  <p className="text-[11px] leading-relaxed text-amber-700">
                    If "Knowledge Units" shows 0, it means the API restricts raw content retrieval for this plan, though the <span className="font-bold underline">ID is fully indexed</span>.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-col items-center gap-3">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Next Phase Available</p>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-teal-50 text-teal-600 text-[10px] font-bold rounded border border-teal-100">PERSONA_READY</span>
                  <span className="px-3 py-1 bg-teal-50 text-teal-600 text-[10px] font-bold rounded border border-teal-100">REPLICA_STAGING</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Filter indexed content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-sm shadow-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all pl-12"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pb-12">
            {/* Pages Results */}
            {filteredPages.map((page, idx) => (
              <motion.div
                key={`page-${idx}`}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex flex-col group hover:border-teal-500/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-2 gap-4">
                  <h4 className="text-sm font-bold text-slate-800 truncate" title={page.title}>
                    {page.title || 'Untitled Page'}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0 capitalize">Page</span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed">{page.content}</p>
                <AnimatePresence>
                  {openPages[idx] && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4 border-t border-slate-50 pt-4">
                      <div className="prose prose-xs max-w-none text-slate-600 text-xs leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">{page.content}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="mt-auto flex justify-between items-center border-t border-slate-50 pt-3">
                  <button onClick={() => togglePage(idx)} className="text-[10px] font-bold text-slate-400 hover:text-teal-600 transition-colors uppercase tracking-widest flex items-center gap-1">
                    {openPages[idx] ? 'CLOSE' : 'VIEW TEXT'} {openPages[idx] ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                  </button>
                  <a href={page.url} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-slate-300 hover:text-teal-600 flex items-center gap-1 transition-colors">
                    URL <ExternalLink size={10} />
                  </a>
                </div>
              </motion.div>
            ))}

            {/* Segments Results */}
            {filteredSegments.map((segment, idx) => (
              <motion.div
                key={`seg-${segment.segment_id}`}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex flex-col group hover:border-teal-500/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-2 gap-4">
                  <h4 className="text-sm font-bold text-slate-800 truncate">
                    Segment {segment.segment_id.slice(0, 8)}
                  </h4>
                  <span className="text-[10px] font-mono text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded leading-none">Scraped Content</span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-4 mb-4 leading-relaxed italic">
                  "{segment.content}"
                </p>
                <AnimatePresence>
                  {openPages[segment.segment_id] && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4 border-t border-slate-50 pt-4">
                      <div className="prose prose-xs max-w-none text-slate-600 text-xs leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">{segment.content}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="mt-auto pt-3 border-t border-slate-50">
                  <button onClick={() => togglePage(segment.segment_id)} className="text-[10px] font-bold text-slate-400 hover:text-teal-600 transition-colors uppercase tracking-widest flex items-center gap-1">
                    {openPages[segment.segment_id] ? 'COLLAPSE' : 'EXPAND CONTENT'} {openPages[segment.segment_id] ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
