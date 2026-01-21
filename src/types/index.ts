export interface ScanOptions {
  depth: 'quick' | 'deep';
  output: string;
}

export interface ScanResult {
  url: string;
  title: string;
  html: string;
  status: number;
  scannedAt: Date;
}
