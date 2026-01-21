import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal, Activity, Trash2 } from 'lucide-react';

interface LogViewerProps {
  logs: LogEntry[];
  onClear: () => void;
}

export const LogViewer: React.FC<LogViewerProps> = ({ logs, onClear }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="w-full max-w-md flex flex-col flex-1 min-h-[200px] mt-6 bg-gray-900/50 rounded-t-2xl border-t border-gray-800 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-900/80 rounded-t-2xl">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-gray-400" />
          <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Activity Log</span>
        </div>
        <button 
          onClick={onClear}
          className="text-gray-600 hover:text-red-400 transition-colors p-1"
          title="Clear Logs"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs scrollbar-hide">
        {logs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-700 gap-2">
                <Activity size={24} />
                <p>Waiting for connection...</p>
            </div>
        )}
        
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-in fade-in slide-in-from-bottom-1 duration-300">
            <span className="text-gray-600 shrink-0">
              {log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
            </span>
            <div className="flex-1 break-all">
              <span className={`
                ${log.type === 'success' ? 'text-green-400' : ''}
                ${log.type === 'error' ? 'text-red-400' : ''}
                ${log.type === 'warning' ? 'text-yellow-400' : ''}
                ${log.type === 'info' ? 'text-blue-300' : ''}
              `}>
                {log.type === 'success' && '✓ '}
                {log.type === 'error' && '✕ '}
                {log.type === 'warning' && '! '}
                {log.message}
              </span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};