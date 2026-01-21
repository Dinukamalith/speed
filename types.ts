export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
  latency?: number;
}

export interface AppConfig {
  url: string;
  interval: number; // in seconds
}

export interface SpeedTestResult {
  averageLatency: number;
  jitter: number;
  score: 'Excellent' | 'Good' | 'Fair' | 'Poor';
}