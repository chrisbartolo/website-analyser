/**
 * Best Practices analyzers barrel export.
 * Re-exports all best practices analysis functions and provides orchestrator.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { BestPracticesAnalysisResult } from '../../types/analysis.js';
import { analyzeHtmlStructure, type HtmlStructureResult } from './html-structure-analyzer.js';
import { extractAccessibilityAudit, type AccessibilityResult } from './accessibility-analyzer.js';
import { analyzeKeyboardNav, type KeyboardNavResult } from './keyboard-analyzer.js';
import { analyzeBrokenLinks, type BrokenLinksResult } from './broken-links-analyzer.js';
import { analyzeRedirects, type RedirectResult } from './redirect-analyzer.js';

// Re-export individual analyzers
export { analyzeHtmlStructure, type HtmlStructureResult } from './html-structure-analyzer.js';
export { extractAccessibilityAudit, type AccessibilityResult } from './accessibility-analyzer.js';
export { analyzeKeyboardNav, type KeyboardNavResult } from './keyboard-analyzer.js';
export { analyzeBrokenLinks, type BrokenLinksResult } from './broken-links-analyzer.js';
export { analyzeRedirects, type RedirectResult } from './redirect-analyzer.js';

// Re-export result type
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
export function runBestPracticesAnalysis(options: BestPracticesOptions): BestPracticesAnalysisResult {
  const { $, pageUrl, rawAudits, accessibilityScore, finalUrl, redirectHistory = [] } = options;

  // Run all analyzers
  const htmlResult = analyzeHtmlStructure($);
  const a11yResult = extractAccessibilityAudit(rawAudits, accessibilityScore);
  const keyboardResult = analyzeKeyboardNav($, rawAudits);
  const brokenLinksResult = analyzeBrokenLinks($, pageUrl);
  const redirectResult = analyzeRedirects(pageUrl, finalUrl, redirectHistory);

  // Aggregate findings and recommendations
  const findings: Finding[] = [
    ...htmlResult.findings,
    ...a11yResult.findings,
    ...keyboardResult.findings,
    ...brokenLinksResult.findings,
    ...redirectResult.findings,
  ];

  const recommendations: Recommendation[] = [
    ...htmlResult.recommendations,
    ...a11yResult.recommendations,
    ...keyboardResult.recommendations,
    ...brokenLinksResult.recommendations,
    ...redirectResult.recommendations,
  ];

  return {
    htmlStructure: htmlResult.htmlStructure,
    accessibility: a11yResult.accessibility,
    keyboard: keyboardResult.keyboard,
    brokenLinks: brokenLinksResult.brokenLinks,
    redirects: redirectResult.redirects,
    findings,
    recommendations,
  };
}
