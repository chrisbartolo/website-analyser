/**
 * SEO analyzers orchestrator.
 * Aggregates all SEO analysis results into a single SEOAnalysisResult.
 */
import type { SEOAnalysisResult } from '../../types/analysis.js';
export type { SEOAnalysisResult };
/**
 * Run comprehensive SEO analysis on a page.
 *
 * @param html - The HTML content of the page
 * @param pageUrl - The URL of the page being analyzed
 * @returns Complete SEO analysis result
 */
export declare function runSEOAnalysis(html: string, pageUrl: string): Promise<SEOAnalysisResult>;
//# sourceMappingURL=index.d.ts.map