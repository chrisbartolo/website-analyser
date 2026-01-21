/**
 * Responsiveness analyzers module.
 * Orchestrates responsive design analysis including breakpoint testing.
 */

import type { Page } from 'puppeteer';
import { analyzeBreakpoints } from './breakpoint-analyzer.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { BreakpointAnalysisResult } from './breakpoint-analyzer.js';

// Re-export individual analyzers and types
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
 * Calculate responsiveness score based on analysis results.
 *
 * @param breakpointResult - Breakpoint analysis result
 * @returns Score from 0-100
 */
function calculateResponsivenessScore(breakpointResult: BreakpointAnalysisResult): number {
  // Start with perfect score
  let score = 100;

  // Deduct points for each breakpoint with overflow
  // Mobile overflow is most severe (-30), tablet (-20), desktop (-15)
  for (const bp of breakpointResult.breakpoints) {
    if (bp.hasHorizontalOverflow) {
      switch (bp.breakpoint) {
        case 'mobile':
          score -= 30;
          break;
        case 'tablet':
          score -= 20;
          break;
        case 'desktop':
          score -= 15;
          break;
      }
    }
  }

  // Ensure score doesn't go below 0
  return Math.max(0, score);
}

/**
 * Run comprehensive responsiveness analysis.
 * Tests the page at multiple viewport sizes to evaluate responsive design.
 *
 * @param page - Puppeteer page instance with loaded content
 * @returns Complete responsiveness analysis result
 */
export async function runResponsivenessAnalysis(
  page: Page
): Promise<ResponsivenessAnalysisResult> {
  // Run breakpoint analysis
  const breakpointResult = await analyzeBreakpoints(page);

  // Aggregate findings and recommendations
  const findings: Finding[] = [...breakpointResult.findings];
  const recommendations: Recommendation[] = [...breakpointResult.recommendations];

  // Calculate overall score
  const score = calculateResponsivenessScore(breakpointResult);

  // Add score-based finding
  if (score === 100) {
    findings.push({
      severity: 'info',
      code: 'RESP_SCORE_EXCELLENT',
      message: 'Excellent responsive design (100/100)',
      details: 'The page layout adapts correctly to all tested breakpoints.',
    });
  } else if (score >= 70) {
    findings.push({
      severity: 'warning',
      code: 'RESP_SCORE_GOOD',
      message: `Good responsive design (${score}/100)`,
      details: 'Some minor responsive issues detected. See recommendations for improvements.',
    });
  } else {
    findings.push({
      severity: 'error',
      code: 'RESP_SCORE_POOR',
      message: `Poor responsive design (${score}/100)`,
      details: 'Significant responsive issues detected. The page may be difficult to use on mobile devices.',
    });
  }

  return {
    breakpoints: breakpointResult,
    score,
    findings,
    recommendations,
  };
}
