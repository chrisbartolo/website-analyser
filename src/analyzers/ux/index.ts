/**
 * UX analyzers barrel export.
 * Re-exports all UX analysis functions and provides orchestrator.
 */

import { loadHtml } from '../../utils/cheerio-loader.js';
import { analyzeNavigation } from './navigation-analyzer.js';
import { analyzeLinkVisibility } from './link-visibility-analyzer.js';
import { analyzeClickDepth } from './click-depth-analyzer.js';
import { analyzePageHierarchy } from './hierarchy-analyzer.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { UXAnalysisResult } from '../../types/analysis.js';

// Re-export individual analyzers
export { analyzeNavigation } from './navigation-analyzer.js';
export type {
  NavigationAnalysisResult,
  NavigationElement,
} from './navigation-analyzer.js';

export { analyzeLinkVisibility } from './link-visibility-analyzer.js';
export type {
  LinkVisibilityAnalysisResult,
  LinkEntry,
} from './link-visibility-analyzer.js';

export { analyzeClickDepth } from './click-depth-analyzer.js';
export type { ClickDepthResult } from './click-depth-analyzer.js';

export { analyzePageHierarchy } from './hierarchy-analyzer.js';
export type { HierarchyResult } from './hierarchy-analyzer.js';

// Re-export result type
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
export function runUXAnalysis(html: string, pageUrl: string): UXAnalysisResult {
  // Load HTML with Cheerio for DOM queries
  const $ = loadHtml(html);

  // Run all 4 UX analyzers
  const navigationResult = analyzeNavigation($);
  const linkVisibilityResult = analyzeLinkVisibility($);
  const clickDepthResult = analyzeClickDepth($, pageUrl);
  const hierarchyResult = analyzePageHierarchy($);

  // Aggregate findings and recommendations
  const findings: Finding[] = [
    ...navigationResult.findings,
    ...linkVisibilityResult.findings,
    ...clickDepthResult.findings,
    ...hierarchyResult.findings,
  ];

  const recommendations: Recommendation[] = [
    ...navigationResult.recommendations,
    ...linkVisibilityResult.recommendations,
    ...clickDepthResult.recommendations,
    ...hierarchyResult.recommendations,
  ];

  // Build the complete UX analysis result
  return {
    navigation: {
      hasNavElement: navigationResult.navCount > 0,
      navCount: navigationResult.navCount,
      hasAriaLabels: navigationResult.withAriaLabel === navigationResult.navCount || navigationResult.navCount <= 1,
      linkCount: navigationResult.totalNavLinks,
    },
    linkVisibility: {
      total: linkVisibilityResult.totalLinks,
      visibleCount: linkVisibilityResult.totalLinks - linkVisibilityResult.emptyLinkCount,
      underlinedCount: linkVisibilityResult.totalLinks, // Cheerio cannot detect computed styles; assume default browser underline
      colorDistinctCount: linkVisibilityResult.totalLinks, // Cheerio cannot detect computed styles; assume default browser color
    },
    clickDepth: clickDepthResult.clickDepth,
    hierarchy: hierarchyResult.hierarchy,
    findings,
    recommendations,
  };
}
