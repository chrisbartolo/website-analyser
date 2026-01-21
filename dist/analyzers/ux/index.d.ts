/**
 * UX analyzers barrel export.
 * Re-exports all UX analysis functions and provides orchestrator.
 */
import type { UXAnalysisResult } from '../../types/analysis.js';
export { analyzeNavigation } from './navigation-analyzer.js';
export type { NavigationAnalysisResult, NavigationElement, } from './navigation-analyzer.js';
export { analyzeLinkVisibility } from './link-visibility-analyzer.js';
export type { LinkVisibilityAnalysisResult, LinkEntry, } from './link-visibility-analyzer.js';
export { analyzeClickDepth } from './click-depth-analyzer.js';
export type { ClickDepthResult } from './click-depth-analyzer.js';
export { analyzePageHierarchy } from './hierarchy-analyzer.js';
export type { HierarchyResult } from './hierarchy-analyzer.js';
export type { UXAnalysisResult };
/**
 * Run complete UX analysis on a page.
 *
 * Combines results from all 4 UX analyzers:
 * - UX-01: Navigation structure analysis
 * - UX-02: Link visibility analysis
 * - UX-03: Click depth analysis (limited - single page)
 * - UX-04: Page hierarchy (semantic landmarks) analysis
 *
 * @param html - The HTML content of the page
 * @param pageUrl - The URL of the page being analyzed
 * @returns Complete UX analysis result
 */
export declare function runUXAnalysis(html: string, pageUrl: string): UXAnalysisResult;
//# sourceMappingURL=index.d.ts.map