/**
 * Color contrast analyzer for accessibility analysis.
 * Extracts color-contrast audit data from Lighthouse results.
 * CONT-01: Readability contrast
 */

import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Color contrast issue found by Lighthouse.
 */
export interface ContrastIssue {
  /** CSS selector for the element */
  selector: string;
  /** HTML snippet of the element */
  snippet: string;
  /** Contrast ratio found */
  contrastRatio: number;
  /** Required contrast ratio */
  requiredRatio: number;
  /** Foreground color */
  foreground: string;
  /** Background color */
  background: string;
  /** Font size in pixels */
  fontSize: string;
  /** Font weight */
  fontWeight: string;
}

/**
 * Result of color contrast analysis.
 */
export interface ContrastAnalysisResult {
  /** Whether the audit passed */
  passed: boolean;
  /** Lighthouse score (0-1) */
  score: number | null;
  /** Number of elements that fail contrast requirements */
  failingElementsCount: number;
  /** Details of contrast issues */
  issues: ContrastIssue[];
  /** Findings based on contrast analysis */
  findings: Finding[];
  /** Recommendations for improving contrast */
  recommendations: Recommendation[];
}

/**
 * WCAG contrast ratio thresholds.
 */
const WCAG_THRESHOLDS = {
  /** AA standard for normal text */
  normalText: 4.5,
  /** AA standard for large text (>= 18pt or >= 14pt bold) */
  largeText: 3.0,
  /** AAA standard for normal text */
  normalTextAAA: 7.0,
  /** AAA standard for large text */
  largeTextAAA: 4.5,
};

/**
 * Extracts a single contrast issue from Lighthouse audit item.
 */
function extractContrastIssue(item: Record<string, unknown>): ContrastIssue | null {
  try {
    const node = item.node as Record<string, unknown> | undefined;
    if (!node) return null;

    return {
      selector: (node.selector as string) || 'unknown',
      snippet: (node.snippet as string) || '',
      contrastRatio: (item.contrastRatio as number) || 0,
      requiredRatio: (item.thresholdAa as number) || WCAG_THRESHOLDS.normalText,
      foreground: (item.foreground as string) || 'unknown',
      background: (item.background as string) || 'unknown',
      fontSize: (item.fontSize as string) || 'unknown',
      fontWeight: (item.fontWeight as string) || 'unknown',
    };
  } catch {
    return null;
  }
}

/**
 * Generates findings based on contrast issues.
 */
function generateFindings(
  passed: boolean,
  failingCount: number,
  issues: ContrastIssue[]
): Finding[] {
  const findings: Finding[] = [];

  if (!passed && failingCount > 0) {
    findings.push({
      severity: 'error',
      code: 'CONT_CONTRAST_FAIL',
      message: `${failingCount} element${failingCount === 1 ? '' : 's'} with insufficient color contrast`,
      details: 'Elements do not meet WCAG 2.1 AA contrast requirements. This makes text difficult to read for users with visual impairments.',
    });

    // Add specific issues as info findings (up to 5)
    const topIssues = issues.slice(0, 5);
    for (const issue of topIssues) {
      const ratio = issue.contrastRatio.toFixed(2);
      const required = issue.requiredRatio.toFixed(1);
      findings.push({
        severity: 'info',
        code: 'CONT_CONTRAST_DETAIL',
        message: `Contrast ratio ${ratio}:1 (needs ${required}:1) for element: ${issue.selector}`,
        details: `Foreground: ${issue.foreground}, Background: ${issue.background}`,
      });
    }

    if (issues.length > 5) {
      findings.push({
        severity: 'info',
        code: 'CONT_CONTRAST_MORE',
        message: `...and ${issues.length - 5} more contrast issues`,
      });
    }
  }

  return findings;
}

/**
 * Generates recommendations based on contrast issues.
 */
function generateRecommendations(
  passed: boolean,
  failingCount: number
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  if (!passed && failingCount > 0) {
    recommendations.push({
      priority: 'high',
      code: 'CONT_FIX_CONTRAST',
      message: `Fix color contrast on ${failingCount} element${failingCount === 1 ? '' : 's'}`,
      codeExample: `/* Ensure text meets WCAG AA contrast ratios */
/* Normal text: minimum 4.5:1 contrast ratio */
/* Large text (>=18pt or >=14pt bold): minimum 3:1 */

.low-contrast-text {
  /* Before: #777 on #fff = 4.48:1 (FAIL) */
  color: #767676; /* After: 4.54:1 (PASS) */
}

/* Use tools like WebAIM Contrast Checker to verify */`,
    });

    if (failingCount > 3) {
      recommendations.push({
        priority: 'medium',
        code: 'CONT_DESIGN_SYSTEM',
        message: 'Consider establishing accessible color guidelines in your design system',
        codeExample: `/* Define accessible color pairings in CSS variables */
:root {
  --text-primary: #1a1a1a;    /* For white backgrounds */
  --text-secondary: #5c5c5c;  /* For white backgrounds */
  --text-on-dark: #ffffff;    /* For dark backgrounds */
  --bg-dark: #2d2d2d;         /* Pairs with --text-on-dark */
}`,
      });
    }
  }

  return recommendations;
}

/**
 * Extracts color contrast audit data from Lighthouse rawAudits.
 * Analyzes the 'color-contrast' audit results and generates findings.
 *
 * @param rawAudits - Raw Lighthouse audits object from LighthouseResult
 * @returns Contrast analysis result with issues, findings, and recommendations
 */
export function extractContrastAudit(
  rawAudits: Record<string, unknown>
): ContrastAnalysisResult {
  const colorContrastAudit = rawAudits['color-contrast'] as Record<string, unknown> | undefined;

  // Default result for missing audit
  if (!colorContrastAudit) {
    return {
      passed: true,
      score: null,
      failingElementsCount: 0,
      issues: [],
      findings: [],
      recommendations: [],
    };
  }

  const score = (colorContrastAudit.score as number) ?? null;
  const passed = score === 1;

  // Extract detailed items from audit details
  const details = colorContrastAudit.details as Record<string, unknown> | undefined;
  const items = (details?.items as Array<Record<string, unknown>>) || [];

  // Parse each item into ContrastIssue
  const issues: ContrastIssue[] = [];
  for (const item of items) {
    const issue = extractContrastIssue(item);
    if (issue) {
      issues.push(issue);
    }
  }

  const failingElementsCount = issues.length;

  // Generate findings and recommendations
  const findings = generateFindings(passed, failingElementsCount, issues);
  const recommendations = generateRecommendations(passed, failingElementsCount);

  return {
    passed,
    score,
    failingElementsCount,
    issues,
    findings,
    recommendations,
  };
}
