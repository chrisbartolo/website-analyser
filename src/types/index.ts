/**
 * Central type exports for the website analyser.
 * Re-exports all types from sub-modules for convenient imports.
 */

// Core scan types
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

// Finding and Recommendation types
export * from './findings.js';

// Analysis result types (SEO, Performance, Security)
export * from './analysis.js';
