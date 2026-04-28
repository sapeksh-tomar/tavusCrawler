import React, { useState } from 'react';
import { Terminal, AlertCircle, CheckCircle2, Info, ChevronDown, ChevronUp, Download } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  details?: any;
}

interface SystemLogsProps {
  logs: LogEntry[];
}

export const SystemLogs: React.FC<SystemLogsProps> = ({ logs }) => {
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedLogs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const downloadTranscript = () => {
    if (logs.length === 0) return;
    
    // Create detailed audit log structure (Industry Standard JSON)
    const transcript = {
      session_info: {
        export_timestamp: new Date().toISOString(),
        user_agent: navigator.userAgent,
        app_version: "1.2.0-tavus-v2-stable",
        event_count: logs.length
      },
      execution_trace: logs.map(log => ({
        event_id: log.id,
        level: log.level.toUpperCase(),
        timestamp: log.timestamp,
        action: log.message,
        payload_details: log.details || null
      }))
    };

    const blob = new Blob([JSON.stringify(transcript, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tavus_engine_transcript_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-slate-400" />
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Deep Diagnostics</h3>
        </div>
        <button 
          onClick={downloadTranscript}
          disabled={logs.length === 0}
          className="text-[9px] font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 bg-teal-50 px-2 py-1 rounded-sm border border-teal-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={10} />
          EXPORT TRANSCRIPT
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar max-h-[400px]">
        {logs.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">No events recorded</p>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="group border border-slate-100 bg-white rounded overflow-hidden transition-all hover:border-slate-200">
              <div 
                onClick={() => log.details && toggleExpand(log.id)}
                className={`p-2 flex justify-between items-start gap-2 cursor-pointer ${log.details ? 'hover:bg-slate-50' : ''}`}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 shrink-0">
                    {log.level === 'error' && <AlertCircle size={10} className="text-red-500" />}
                    {log.level === 'success' && <CheckCircle2 size={10} className="text-green-500" />}
                    {log.level === 'info' && <Info size={10} className="text-teal-600" />}
                    <span className={`text-[9px] font-bold uppercase tracking-tighter ${
                      log.level === 'error' ? 'text-red-600' : 
                      log.level === 'success' ? 'text-green-600' : 'text-slate-400'
                    }`}>
                      {log.level}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-tight font-medium">
                    {log.message}
                  </p>
                </div>
                
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[8px] font-mono text-slate-300">
                    {log.timestamp}
                  </span>
                  {log.details && (
                    <div className="text-teal-500">
                      {expandedLogs[log.id] ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </div>
                  )}
                </div>
              </div>

              {log.details && expandedLogs[log.id] && (
                <div className="px-2 pb-2 mt-1">
                  <div className="bg-slate-900 rounded p-2 overflow-x-auto">
                    <pre className="text-[9px] font-mono text-teal-400 whitespace-pre-wrap">
                      {typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
