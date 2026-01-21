import React from 'react';
import { ConnectionStatus } from '../types';
import { Power } from 'lucide-react';

interface PowerButtonProps {
  status: ConnectionStatus;
  onClick: () => void;
}

export const PowerButton: React.FC<PowerButtonProps> = ({ status, onClick }) => {
  const isConnected = status === ConnectionStatus.CONNECTED;
  const isConnecting = status === ConnectionStatus.CONNECTING;

  // Determine styles based on state
  let ringColor = 'border-gray-700';
  let innerColor = 'bg-gray-800';
  let iconColor = 'text-gray-500';
  let shadowClass = '';

  if (isConnected) {
    ringColor = 'border-primary-500';
    innerColor = 'bg-gradient-to-br from-primary-400 to-primary-600';
    iconColor = 'text-white';
    shadowClass = 'shadow-glow-intense';
  } else if (isConnecting) {
    ringColor = 'border-yellow-500';
    innerColor = 'bg-gray-800';
    iconColor = 'text-yellow-500';
    shadowClass = 'shadow-none';
  }

  return (
    <div className="relative flex items-center justify-center my-8">
      {/* Outer pulsing ring (only when connected) */}
      {isConnected && (
        <div className="absolute w-48 h-48 rounded-full border border-primary-500/30 animate-ping-slow"></div>
      )}
      {isConnected && (
        <div className="absolute w-48 h-48 rounded-full border border-primary-500/20 animate-ping-slow" style={{ animationDelay: '1s' }}></div>
      )}

      {/* Main button container */}
      <button
        onClick={onClick}
        className={`
          relative w-40 h-40 rounded-full border-4 ${ringColor} 
          flex items-center justify-center transition-all duration-500 ease-out
          ${shadowClass} hover:scale-105 active:scale-95 z-10 bg-gray-950
        `}
        aria-label={isConnected ? 'Disconnect' : 'Connect'}
      >
        {/* Inner circle */}
        <div className={`
          w-32 h-32 rounded-full ${innerColor} 
          flex items-center justify-center transition-all duration-500
          shadow-inner
        `}>
          <Power 
            size={48} 
            className={`${iconColor} transition-colors duration-300 ${isConnecting ? 'animate-pulse' : ''}`} 
          />
        </div>
      </button>

      {/* Status Label (Absolute positioned below) */}
      <div className="absolute -bottom-12 flex flex-col items-center">
        <span className={`text-lg font-medium tracking-wide transition-colors duration-300 ${isConnected ? 'text-primary-400' : 'text-gray-400'}`}>
          {status === ConnectionStatus.DISCONNECTED && 'DISCONNECTED'}
          {status === ConnectionStatus.CONNECTING && 'CONNECTING...'}
          {status === ConnectionStatus.CONNECTED && 'CONNECTED'}
        </span>
        {isConnected && (
            <span className="text-xs text-primary-400/70 font-mono mt-1 animate-pulse">
                RUNNING IN BACKGROUND
            </span>
        )}
      </div>
    </div>
  );
};