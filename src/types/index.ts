/**
 * Central type exports for the website analyser.
 * Re-exports all types from sub-modules for convenient imports.
 *
 * Available analysis result types:
 * - SEOAnalysisResult
 * - PerformanceAnalysisResult
 * - SecurityAnalysisResult
 * - MobileAnalysisResult (Mobile Optimization)
 * - UXAnalysisResult (User Experience)
 * - ContentAnalysisResult (Content Architecture)
 * - BestPracticesAnalysisResult
 * - ResponsivenessAnalysisResult
 * - CrawlabilityAnalysisResult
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

// Analysis result types (all 9 categories)
export * from './analysis.js';

// Grade types (Phase 4)
export * from './grades.js';

// Branding config types (Phase 4)
export * from './config.js';
