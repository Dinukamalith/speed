import React, { useState, useRef, useEffect } from 'react';
import { Globe, Clock, ChevronDown, Wifi, Check } from 'lucide-react';
import { ConnectionStatus } from '../types';

interface InputPanelProps {
  url: string;
  setUrl: (val: string) => void;
  interval: number;
  setInterval: (val: number) => void;
  status: ConnectionStatus;
}

// Configuration for ISPs
const ISP_OPTIONS = [
  { name: 'Mobitel', host: 'www.mobitel.lk', color: 'text-blue-400' },
  { name: 'Airtel', host: 'www.airtel.lk', color: 'text-red-400' },
  { name: 'Dialog', host: 'www.dialog.lk', color: 'text-yellow-400' },
  { name: 'Hutch', host: 'selfcare.hutch.lk', color: 'text-orange-400' },
];

export const InputPanel: React.FC<InputPanelProps> = ({ 
  url, 
  setUrl, 
  interval, 
  setInterval,
  status 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const disabled = status !== ConnectionStatus.DISCONNECTED;

  // Find the currently selected ISP name based on the hidden URL
  const selectedISP = ISP_OPTIONS.find(opt => opt.host === url);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (host: string) => {
    if (!disabled) {
      setUrl(host);
      setIsOpen(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-4 px-6">
      
      {/* ISP Selector (Dropdown) */}
      <div className={`relative ${disabled ? 'opacity-50 pointer-events-none' : 'opacity-100'}`} ref={dropdownRef}>
        <div className="absolute -top-2 left-2 bg-gray-950 px-1 text-xs text-gray-500 z-20">Select Network</div>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between pl-10 pr-3 py-3 border rounded-xl bg-gray-900 text-left transition-all shadow-sm focus:outline-none focus:ring-1 focus:ring-primary-500
            ${isOpen ? 'border-primary-500 ring-1 ring-primary-500' : 'border-gray-800'}
          `}
        >
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Wifi className={`h-5 w-5 transition-colors ${selectedISP ? 'text-primary-400' : 'text-gray-500'}`} />
          </div>
          
          <span className={`block truncate ${selectedISP ? 'text-gray-100 font-medium' : 'text-gray-500'}`}>
            {selectedISP ? selectedISP.name : 'Choose your ISP...'}
          </span>
          
          <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute z-50 mt-2 w-full bg-gray-900 border border-gray-800 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
            <ul className="max-h-60 overflow-auto py-1">
              {ISP_OPTIONS.map((isp) => {
                const isSelected = url === isp.host;
                return (
                  <li key={isp.name}>
                    <button
                      onClick={() => handleSelect(isp.host)}
                      className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-gray-800
                        ${isSelected ? 'bg-gray-800/50' : ''}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-primary-500' : 'bg-gray-600'}`} />
                        <span className={`font-medium ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                          {isp.name}
                        </span>
                      </div>
                      {isSelected && <Check size={16} className="text-primary-400" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Interval Input */}
      <div className={`group relative transition-opacity duration-300 ${disabled ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Clock className="h-5 w-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
        </div>
        <input
          type="number"
          min="5"
          max="3600"
          value={interval}
          onChange={(e) => setInterval(Number(e.target.value))}
          className="block w-full pl-10 pr-12 py-3 border border-gray-800 rounded-xl leading-5 bg-gray-900 text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all shadow-sm"
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span className="text-gray-500 sm:text-sm">sec</span>
        </div>
        <div className="absolute -top-2 left-2 bg-gray-950 px-1 text-xs text-gray-500">Refresh Interval</div>
      </div>
    </div>
  );
};