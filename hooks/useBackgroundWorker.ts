import { useEffect, useRef, useState, useCallback } from 'react';
import { ConnectionStatus, LogEntry, SpeedTestResult } from '../types';

const WORKER_CODE = `
  let intervalId = null;

  self.onmessage = async function(e) {
    const { type, payload } = e.data;

    const performRequest = async (url) => {
      const start = Date.now();
      try {
        await fetch(url, { 
          method: 'GET',
          mode: 'no-cors',
          cache: 'no-cache',
          headers: { 'Cache-Control': 'no-cache' }
        });
        const end = Date.now();
        return { success: true, latency: end - start };
      } catch (error) {
        return { success: false, error: error.message };
      }
    };

    if (type === 'START') {
      const { url, interval } = payload;
      if (intervalId) clearInterval(intervalId);

      const runPing = async () => {
        const result = await performRequest(url);
        if (result.success) {
          self.postMessage({ type: 'PING_SUCCESS', payload: { latency: result.latency } });
        } else {
          self.postMessage({ type: 'PING_ERROR', payload: { error: result.error } });
        }
      };

      runPing();
      intervalId = setInterval(runPing, interval * 1000);
      
    } else if (type === 'STOP') {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    } else if (type === 'RUN_SPEED_TEST') {
      const { url } = payload;
      const samples = [];
      
      // Perform 5 rapid bursts
      for(let i=0; i<5; i++) {
         const result = await performRequest(url);
         if (result.success) samples.push(result.latency);
         // tiny delay between bursts
         await new Promise(r => setTimeout(r, 200));
      }

      if (samples.length > 0) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        // Calculate jitter (variance)
        const jitter = Math.max(...samples) - Math.min(...samples);
        self.postMessage({ type: 'SPEED_TEST_COMPLETE', payload: { average: avg, jitter } });
      } else {
        self.postMessage({ type: 'SPEED_TEST_ERROR', payload: { error: 'All requests failed' } });
      }
    }
  };
`;

export const useBackgroundWorker = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [lastPing, setLastPing] = useState<Date | null>(null);
  const [lastLatency, setLastLatency] = useState<number | null>(null);
  
  // Speed Test State
  const [isTestingSpeed, setIsTestingSpeed] = useState(false);
  const [speedResult, setSpeedResult] = useState<SpeedTestResult | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const wakeLockRef = useRef<any>(null);

  useEffect(() => {
    const blob = new Blob([WORKER_CODE], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    workerRef.current = worker;

    worker.onmessage = (e) => {
      const { type, payload } = e.data;

      if (type === 'PING_SUCCESS') {
        setLastPing(new Date());
        setLastLatency(payload.latency);
        addLog(`Keep-alive signal sent. (${payload.latency}ms)`, 'success', payload.latency);
      } else if (type === 'PING_ERROR') {
        setStatus(ConnectionStatus.ERROR);
        addLog(`Connection failed: ${payload.error}`, 'error');
      } else if (type === 'SPEED_TEST_COMPLETE') {
        setIsTestingSpeed(false);
        const { average, jitter } = payload;
        
        let score: SpeedTestResult['score'] = 'Poor';
        if (average < 100) score = 'Excellent';
        else if (average < 300) score = 'Good';
        else if (average < 600) score = 'Fair';

        setSpeedResult({ averageLatency: Math.round(average), jitter: Math.round(jitter), score });
        addLog(`Speed Test Complete: Avg ${Math.round(average)}ms`, 'info');
      } else if (type === 'SPEED_TEST_ERROR') {
        setIsTestingSpeed(false);
        addLog(`Speed Test Failed: ${payload.error}`, 'error');
      }
    };

    return () => {
      worker.terminate();
      releaseWakeLock();
    };
  }, []);

  // --- Wake Lock Logic ---
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        addLog('Device Wake Lock active.', 'info');
      }
    } catch (err: any) {
      console.warn(`Wake Lock failed: ${err.name}, ${err.message}`);
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Re-request wake lock if tab visibility changes (e.g. user switches apps and comes back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && status === ConnectionStatus.CONNECTED) {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [status]);
  // -----------------------

  const addLog = (message: string, type: LogEntry['type'], latency?: number) => {
    setLogs(prev => {
      const newEntry: LogEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        message,
        type,
        latency
      };
      return [newEntry, ...prev].slice(0, 50);
    });
  };

  const validateUrl = (url: string) => {
    let validUrl = url;
    if (!/^https?:\/\//i.test(validUrl)) {
      validUrl = 'https://' + validUrl;
    }
    try {
      new URL(validUrl);
      return validUrl;
    } catch (e) {
      return null;
    }
  };

  const connect = useCallback(async (url: string, interval: number) => {
    if (!workerRef.current) return;
    const validUrl = validateUrl(url);
    if (!validUrl) {
      addLog('Invalid URL provided.', 'error');
      return;
    }

    setStatus(ConnectionStatus.CONNECTING);
    addLog(`Initiating connection to ${validUrl}...`, 'info');
    
    // Attempt to keep device awake
    await requestWakeLock();

    setTimeout(() => {
      setStatus(ConnectionStatus.CONNECTED);
      workerRef.current?.postMessage({
        type: 'START',
        payload: { url: validUrl, interval }
      });
      addLog('Background service started.', 'info');
    }, 800);
  }, []);

  const disconnect = useCallback(() => {
    if (!workerRef.current) return;
    workerRef.current.postMessage({ type: 'STOP' });
    setStatus(ConnectionStatus.DISCONNECTED);
    setLastPing(null);
    setLastLatency(null);
    releaseWakeLock();
    addLog('Service stopped by user.', 'warning');
  }, []);

  const runSpeedTest = useCallback((url: string) => {
    if (!workerRef.current) return;
    const validUrl = validateUrl(url);
    if (!validUrl) {
      addLog('Invalid URL for speed test.', 'error');
      return;
    }

    setIsTestingSpeed(true);
    setSpeedResult(null);
    addLog('Running speed analysis...', 'info');
    workerRef.current.postMessage({
      type: 'RUN_SPEED_TEST',
      payload: { url: validUrl }
    });
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  return {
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
  };
};