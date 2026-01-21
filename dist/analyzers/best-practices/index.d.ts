/**
 * Best Practices analyzers barrel export.
 * Re-exports all best practices analysis functions and provides orchestrator.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { BestPracticesAnalysisResult } from '../../types/analysis.js';
export { analyzeHtmlStructure, type HtmlStructureResult } from './html-structure-analyzer.js';
export { extractAccessibilityAudit, type AccessibilityResult } from './accessibility-analyzer.js';
export { analyzeKeyboardNav, type KeyboardNavResult } from './keyboard-analyzer.js';
export { analyzeBrokenLinks, type BrokenLinksResult } from './broken-links-analyzer.js';
export { analyzeRedirects, type RedirectResult } from './redirect-analyzer.js';
export type { BestPracticesAnalysisResult };
/**
 * Options for running best practices analysis.
 */
export interface BestPracticesOptions {
    /** Cheerio instance with loaded HTML */
    $: CheerioAPI;
    /** Current page URL */
    pageUrl: string;
    /** Lighthouse rawAudits (nullable) */
    rawAudits: Record<string, unknown> | null;
    /** Lighthouse accessibility score (nullable) */
    accessibilityScore: number | null;
    /** Final URL after redirects */
    finalUrl: string;
    /** Redirect history (URLs visited during redirect chain) */
    redirectHistory?: string[];
}
/**
 * Run complete best practices analysis.
 *
 * @param options - Best practices analysis options
 * @returns Complete best practices analysis result
 */
export declare function runBestPracticesAnalysis(options: BestPracticesOptions): BestPracticesAnalysisResult;
//# sourceMappingURL=index.d.ts.map