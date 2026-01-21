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
export * from './findings.js';
export * from './analysis.js';
//# sourceMappingURL=index.d.ts.map