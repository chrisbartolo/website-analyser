/**
 * Responsiveness analyzers module.
 * Orchestrates responsive design analysis including breakpoint testing.
 */
import type { Page } from 'puppeteer';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { BreakpointAnalysisResult } from './breakpoint-analyzer.js';
export { analyzeBreakpoints, BREAKPOINTS } from './breakpoint-analyzer.js';
export type { BreakpointAnalysisResult, BreakpointTestResult } from './breakpoint-analyzer.js';
/**
 * Complete responsiveness analysis result.
 */
export interface ResponsivenessAnalysisResult {
    /** Breakpoint analysis results */
    breakpoints: BreakpointAnalysisResult;
    /** Overall responsive design score (0-100) */
    score: number;
    /** Aggregated findings from all analyzers */
    findings: Finding[];
    /** Aggregated recommendations from all analyzers */
    recommendations: Recommendation[];
}
/**
 * Run comprehensive responsiveness analysis.
 * Tests the page at multiple viewport sizes to evaluate responsive design.
 *
 * @param page - Puppeteer page instance with loaded content
 * @returns Complete responsiveness analysis result
 */
export declare function runResponsivenessAnalysis(page: Page): Promise<ResponsivenessAnalysisResult>;
//# sourceMappingURL=index.d.ts.map