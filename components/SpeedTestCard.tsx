import React from 'react';
import { Gauge, Zap, AlertCircle } from 'lucide-react';
import { SpeedTestResult } from '../types';

interface SpeedTestCardProps {
  onRunTest: () => void;
  isTesting: boolean;
  result: SpeedTestResult | null;
  disabled: boolean;
}

export const SpeedTestCard: React.FC<SpeedTestCardProps> = ({ onRunTest, isTesting, result, disabled }) => {
  return (
    <div className="w-full max-w-md px-6 mt-4">
      <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 flex flex-col items-center space-y-3">
        
        <div className="w-full flex justify-between items-center border-b border-gray-800 pb-2">
            <div className="flex items-center gap-2 text-gray-400">
                <Gauge size={16} />
                <span className="text-xs font-medium uppercase tracking-wider">Latency Test</span>
            </div>
            {result && !isTesting && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    result.score === 'Excellent' ? 'bg-green-500/10 text-green-400' :
                    result.score === 'Good' ? 'bg-blue-500/10 text-blue-400' :
                    'bg-red-500/10 text-red-400'
                }`}>
                    {result.score}
                </span>
            )}
        </div>

        {/* Action Button / Progress */}
        {!isTesting && !result && (
             <button 
                onClick={onRunTest}
                disabled={disabled}
                className={`w-full py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2
                    ${disabled 
                        ? 'bg-gray-800 text-gray-600 cursor-not-allowed' 
                        : 'bg-gray-800 hover:bg-gray-700 text-white hover:text-primary-400'
                    }`}
             >
                <Zap size={14} />
                {disabled ? "Select Network to Test" : "Run Speed Analysis"}
             </button>
        )}

        {isTesting && (
            <div className="w-full py-2 flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-primary-400 animate-pulse">Analyzing network response...</span>
            </div>
        )}

        {/* Results Display */}
        {result && !isTesting && (
            <div className="w-full grid grid-cols-2 gap-4 pt-1 animate-in fade-in slide-in-from-top-2">
                <div className="text-center">
                    <span className="block text-gray-500 text-[10px] uppercase">Avg Response</span>
                    <span className="text-xl font-bold text-white font-mono">{result.averageLatency}ms</span>
                </div>
                <div className="text-center">
                    <span className="block text-gray-500 text-[10px] uppercase">Jitter</span>
                    <span className="text-xl font-bold text-gray-400 font-mono">±{result.jitter}ms</span>
                </div>
                <button 
                    onClick={onRunTest}
                    className="col-span-2 text-xs text-primary-500 hover:text-primary-400 underline mt-1"
                >
                    Run Again
                </button>
            </div>
        )}
      </div>
    </div>
  );
};