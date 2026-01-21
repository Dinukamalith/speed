import React, { useState } from 'react';
import { useBackgroundWorker } from './hooks/useBackgroundWorker';
import { PowerButton } from './components/PowerButton';
import { InputPanel } from './components/InputPanel';
import { LogViewer } from './components/LogViewer';
import { StatsBar } from './components/StatsBar';
import { SpeedTestCard } from './components/SpeedTestCard';
import { ConnectionStatus } from './types';
import { Info, Shield } from 'lucide-react';

export default function App() {
  const [url, setUrl] = useState('');
  const [interval, setInterval] = useState(15);
  
  const { 
    status, 
    logs, 
    lastPing, 
    lastLatency,
    connect, 
    disconnect, 
    clearLogs,
    runSpeedTest,
    isTestingSpeed,
    speedResult
  } = useBackgroundWorker();

  const handleToggle = () => {
    if (status === ConnectionStatus.CONNECTED || status === ConnectionStatus.CONNECTING) {
      disconnect();
    } else {
      // The hook handles validation, but we check emptiness here for UX if needed
      connect(url, interval);
    }
  };

  const handleRunSpeedTest = () => {
      if (url) {
          runSpeedTest(url);
      }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center text-gray-200 relative overflow-hidden font-sans selection:bg-primary-500/30">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary-600/10 rounded-full blur-[120px]"></div>
         <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Header */}
      <header className="w-full max-w-md flex justify-between items-center p-6 z-10">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-primary-400 to-primary-600 rounded-lg flex items-center justify-center shadow-glow">
                <Shield size={18} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">PulseKeep</h1>
        </div>
        <button 
          className="p-2 rounded-full hover:bg-gray-800 transition-colors text-gray-400 hover:text-white"
          title="About PulseKeep"
          onClick={() => alert("PulseKeep\nVersion 1.1\n\nA persistent background connectivity tool.")}
        >
            <Info size={20} />
        </button>
      </header>

      {/* Main Interaction Area */}
      <main className="flex-1 w-full max-w-md flex flex-col items-center z-10">
        
        {/* Power Button */}
        <div className="mt-4 mb-2">
            <PowerButton status={status} onClick={handleToggle} />
        </div>

        {/* Stats */}
        <StatsBar 
            status={status} 
            lastPing={lastPing} 
            interval={interval} 
            lastLatency={lastLatency}
        />

        {/* Inputs */}
        <div className="w-full mt-6">
            <InputPanel 
                url={url} 
                setUrl={setUrl} 
                interval={interval} 
                setInterval={setInterval} 
                status={status} 
            />
        </div>

        {/* Speed Test Panel */}
        <SpeedTestCard 
            onRunTest={handleRunSpeedTest}
            isTesting={isTestingSpeed}
            result={speedResult}
            disabled={!url || status === ConnectionStatus.CONNECTING}
        />

        {/* Logs */}
        <LogViewer logs={logs} onClear={clearLogs} />

      </main>
    </div>
  );
}