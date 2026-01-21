import React, { useEffect, useState } from 'react';
import { ConnectionStatus } from '../types';
import { Activity, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface StatsBarProps {
  status: ConnectionStatus;
  lastPing: Date | null;
  interval: number;
  lastLatency: number | null;
}

export const StatsBar: React.FC<StatsBarProps> = ({ status, lastPing, interval, lastLatency }) => {
  const [nextPingIn, setNextPingIn] = useState<number>(0);
  const isConnected = status === ConnectionStatus.CONNECTED;

  useEffect(() => {
    if (!isConnected || !lastPing) {
      setNextPingIn(0);
      return;
    }

    const timer = setInterval(() => {
      const now = new Date();
      const elapsed = (now.getTime() - lastPing.getTime()) / 1000;
      const remaining = Math.max(0, interval - elapsed);
      setNextPingIn(Math.ceil(remaining));
    }, 1000);

    return () => clearInterval(timer);
  }, [isConnected, lastPing, interval]);

  // Latency Color Logic
  const getLatencyColor = (ms: number) => {
    if (ms < 200) return 'text-green-400';
    if (ms < 500) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-md px-4 py-2">
        {/* Status */}
        <div className="flex flex-col items-center bg-gray-900 rounded-lg p-2 border border-gray-800">
            <ShieldCheck size={16} className={isConnected ? "text-green-500" : "text-gray-600"} />
            <span className="text-[10px] text-gray-500 mt-1 uppercase">Secure</span>
            <span className="text-xs font-semibold text-gray-300">
                {isConnected ? 'Active' : 'Idle'}
            </span>
        </div>

        {/* Latency / Ping */}
        <div className="flex flex-col items-center bg-gray-900 rounded-lg p-2 border border-gray-800">
             <Activity size={16} className={lastLatency ? getLatencyColor(lastLatency) : "text-gray-600"} />
            <span className="text-[10px] text-gray-500 mt-1 uppercase">Ping</span>
            <span className={`text-xs font-semibold ${lastLatency ? getLatencyColor(lastLatency) : 'text-gray-300'} font-mono`}>
                {lastLatency ? `${lastLatency}ms` : '--'}
            </span>
        </div>

        {/* Next Refresh */}
        <div className="flex flex-col items-center bg-gray-900 rounded-lg p-2 border border-gray-800">
            <ArrowUpRight size={16} className={isConnected ? "text-primary-400" : "text-gray-600"} />
            <span className="text-[10px] text-gray-500 mt-1 uppercase">Next Ping</span>
            <span className="text-xs font-semibold text-gray-300 font-mono">
                {isConnected ? `${nextPingIn}s` : '--'}
            </span>
        </div>
    </div>
  );
};