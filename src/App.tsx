/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { InputPanel } from './components/InputPanel';
import { CrawlStatus } from './components/CrawlStatus';
import { ResultsView } from './components/ResultsView';
import { startCrawl, getCrawlStatus, recrawlDocument, getSegments } from './lib/api';
import { DocumentResult } from './types/tavus';
import { AlertCircle, ArrowLeft, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type AppState = 'input' | 'processing' | 'results';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  details?: any;
}

import { SystemLogs } from './components/SystemLogs';

export default function App() {
  const [state, setState] = useState<AppState>('input');
  const [currentCrawl, setCurrentCrawl] = useState<DocumentResult | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((message: string, level: LogEntry['level'] = 'info', details?: any) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      level,
      message,
      details
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100)); // Increased to 100
  }, []);

  // Initialize from session storage if available
  useEffect(() => {
    addLog('System initialized. Checking local session storage...', 'info');
    const saved = sessionStorage.getItem('tavus_last_crawl');
    if (saved) {
      const data = JSON.parse(saved);
      setCurrentCrawl(data);
      addLog(`Found active session for document: ${data.document_id}`, 'success');
      if (data.status === 'ready') {
        setState('results');
      } else {
        setState('processing');
        pollStatus(data.document_id);
      }
    }
  }, []);

  const saveToSession = (data: DocumentResult) => {
    sessionStorage.setItem('tavus_last_crawl', JSON.stringify(data));
  };

  const pollStatus = useCallback(async (id: string, key?: string) => {
    if (isPolling) return;
    setIsPolling(true);
    setError(null);
    addLog('Initiating engine status cycle...', 'info', {
      function: 'pollStatus.entry',
      document_id: id,
      polling_state: true
    });

    const check = async () => {
      addLog(`Executing loop check for ID: ${id}`, 'info', { function: 'pollStatus.checkSubroutine' });
      try {
        const result = await getCrawlStatus(id, key || apiKey);
        addLog(`Engine Pulse: Status mapped to '${result.status}'`, 'info', { function: 'pollStatus.onPulse', status: result.status });
        setCurrentCrawl(result);
        saveToSession(result);

        if (result.status === 'ready') {
          addLog('Status terminal: READY. Entering content extraction phase...', 'success', { function: 'pollStatus.transition' });
          // Fetch segments to show the actual scraped data
          addLog('Calling granular segment extraction...', 'info', { function: 'getSegments.entry' });
          try {
            const segmentsResp = await getSegments(id, key || apiKey);
            result.segments = segmentsResp.data;
            addLog(`Gained access to ${result.segments.length} content segments.`, 'success', { function: 'getSegments.onSuccess' });
          } catch (segErr) {
            addLog('Extraction Warning: Meta-only mode engaged.', 'warn', { function: 'getSegments.onError', reason: 'Access denied or empty' });
          }

          setState('results');
          setIsPolling(false);
          addLog('Crawl completed successfully. Content indexed.', 'success', {
            document_id: result.document_id,
            total_pages: result.results?.total_pages_crawled,
            root_domain: result.results?.root_domain,
            segments_count: result.segments?.length || 0
          });
          saveToSession(result);
          setCurrentCrawl(result);
          return true;
        } else if (result.status === 'error') {
          const msg = 'The crawl failed at the engine level. Verify URL safety.';
          setError(msg);
          addLog(msg, 'error', result);
          setIsPolling(false);
          return true;
        }
        addLog(`Status: ${result.status}. Awaiting engine pulse...`, 'info', {
          full_response: result,
          status: result.status,
          updated_at: result.updated_at
        });
        return false;
      } catch (err: any) {
        const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Network error during pulse check.';
        
        // If document is not found, clear state to prevent stuck UI
        if (err.response?.status === 404 || errorMsg.toLowerCase().includes('not found')) {
          addLog(`Critical: Document ${id} missing from engine. Resetting...`, 'error');
          resetApp();
          return true;
        }

        setError(errorMsg);
        addLog(`Pulse failed: ${errorMsg}`, 'error', {
          original_error: err.message,
          response_data: err.response?.data
        });
        setIsPolling(false);
        return true;
      }
    };

    // Initial check
    const done = await check();
    if (done) return;

    // Start interval
    const interval = setInterval(async () => {
      const finished = await check();
      if (finished) clearInterval(interval);
    }, 5000);

    return () => clearInterval(interval);
  }, [apiKey, isPolling, addLog]);

  const handleStartCrawl = async (config: { url: string; apiKey: string; depth: number; maxPages: number }) => {
    setError(null);
    setApiKey(config.apiKey);
    setState('processing');
    addLog('Requesting new crawl for: ' + config.url, 'info', {
      function: 'handleStartCrawl',
      timestamp_ns: performance.now(),
      config: {
        document_url: config.url,
        crawl: {
          depth: config.depth,
          max_pages: config.maxPages
        }
      }
    });

    try {
      const response = await startCrawl({
        document_url: config.url,
        crawl: {
          depth: config.depth,
          max_pages: config.maxPages
        }
      }, config.apiKey);

      addLog(`API: startCrawl returned success`, 'success', {
        function: 'handleStartCrawl.onSuccess',
        document_id: response.document_id,
        raw_response: response
      });

      // Map response to initial result structure
      const initialResult: DocumentResult = {
        document_id: response.document_id,
        status: response.status,
        created_at: response.created_at,
        updated_at: response.updated_at
      };

      setCurrentCrawl(initialResult);
      saveToSession(initialResult);
      pollStatus(initialResult.document_id, config.apiKey);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'API Handshake failed.';
      
      if (errorMsg.toLowerCase().includes('not found')) {
        addLog('Attempted to crawl a document that no longer exists. Resetting.', 'error');
        resetApp();
        return;
      }

      setError(errorMsg);
      addLog(`Crawl failed to start: ${errorMsg}`, 'error');
      setState('input');
    }
  };

  const handleRecrawl = async () => {
    if (!currentCrawl) return;
    setError(null);
    setState('processing');
    addLog(`Requesting recrawl for ID: ${currentCrawl.document_id}`, 'info');

    try {
      const response = await recrawlDocument(currentCrawl.document_id, apiKey);
      addLog('Recrawl successfully queued.', 'success');
      const initialResult: DocumentResult = {
        document_id: response.document_id,
        status: response.status,
        created_at: response.created_at,
        updated_at: response.updated_at
      };
      setCurrentCrawl(initialResult);
      pollStatus(response.document_id);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Recrawl request denied.';
      
      if (err.response?.status === 404 || errorMsg.toLowerCase().includes('not found')) {
        addLog(`Recrawl target ${currentCrawl.document_id} missing. Resetting.`, 'error');
        resetApp();
        return;
      }

      setError(errorMsg);
      addLog(`Recrawl failed: ${errorMsg}`, 'error');
      setState('results');
    }
  };

  const resetApp = () => {
    addLog('Resetting state machine to idle.', 'info', { function: 'resetApp' });
    setState('input');
    setCurrentCrawl(null);
    setError(null);
    sessionStorage.removeItem('tavus_last_crawl');
  };
  
  return (
    <Layout
      sidebarContent={
        <div className="flex flex-col gap-8 h-full">
          <InputPanel 
            onCrawl={handleStartCrawl} 
            isLoading={state === 'processing'}
            onReset={resetApp}
            isResultsView={state !== 'input'}
          />
          <div className="flex-1 mt-4 border-t border-slate-100 pt-6 min-h-0">
            <SystemLogs logs={logs} />
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        {/* Global Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-50 border-b border-red-100 p-4 flex items-center gap-3 text-red-700 shrink-0"
            >
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {state === 'input' && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6"
            >
              <div className="w-20 h-20 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center text-slate-300">
                <Globe size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-light text-slate-900">Ready to Extract</h2>
                <p className="text-slate-500 max-w-sm mx-auto">
                  Configure your target URL and parameters in the sidebar to begin building your knowledge base.
                </p>
              </div>
            </motion.div>
          )}

          {(state === 'processing' || state === 'results') && (
            <motion.div
              key="active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <CrawlStatus 
                status={currentCrawl} 
                onRefresh={() => currentCrawl && pollStatus(currentCrawl.document_id)}
                isPolling={isPolling}
              />
              
              <div className="flex-1 bg-slate-50/50 p-8 overflow-y-auto">
                {state === 'processing' ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-12 h-12 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Indexing Content...</p>
                  </div>
                ) : (
                  currentCrawl && <ResultsView data={currentCrawl} onRecrawl={handleRecrawl} />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

