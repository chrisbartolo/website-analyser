/**
 * Accessibility basics analyzer via Lighthouse extraction.
 * Implements BEST-02: Check accessibility basics (alt text, ARIA labels, color contrast).
 */

import type { Finding, Recommendation } from '../../types/findings.js';
import type { AccessibilityBasicsData } from '../../types/analysis.js';

export interface AccessibilityResult {
  accessibility: AccessibilityBasicsData;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Lighthouse audit type (simplified for extraction).
 */
interface LighthouseAudit {
  score: number | null;
  details?: {
    items?: Array<unknown>;
  };
}

/**
 * Lighthouse accessibility audit IDs and their mapping.
 */
const ACCESSIBILITY_AUDITS: Record<string, { code: string; message: string; priority: 'high' | 'medium' | 'low' }> = {
  // Images
  'image-alt': { code: 'BEST_MISSING_ALT', message: 'Images missing alt text', priority: 'high' },
  'input-image-alt': { code: 'BEST_INPUT_IMAGE_ALT', message: 'Input images missing alt text', priority: 'high' },

  // ARIA
  'aria-allowed-attr': { code: 'BEST_ARIA_INVALID', message: 'Invalid ARIA attributes', priority: 'medium' },
  'aria-required-attr': { code: 'BEST_ARIA_MISSING', message: 'Missing required ARIA attributes', priority: 'medium' },
  'aria-valid-attr': { code: 'BEST_ARIA_ATTR_INVALID', message: 'Invalid ARIA attribute names', priority: 'medium' },
  'aria-valid-attr-value': { code: 'BEST_ARIA_VALUE_INVALID', message: 'Invalid ARIA attribute values', priority: 'medium' },

  // Interactive elements
  'button-name': { code: 'BEST_BUTTON_NO_NAME', message: 'Buttons lack accessible names', priority: 'high' },
  'link-name': { code: 'BEST_LINK_NO_NAME', message: 'Links lack discernible text', priority: 'high' },
  'label': { code: 'BEST_INPUT_NO_LABEL', message: 'Form inputs lack labels', priority: 'high' },

  // Document structure
  'document-title': { code: 'BEST_NO_TITLE', message: 'Document lacks title element', priority: 'high' },
  'html-has-lang': { code: 'BEST_NO_HTML_LANG', message: 'HTML element lacks lang attribute', priority: 'medium' },
  'valid-lang': { code: 'BEST_INVALID_LANG', message: 'Invalid lang attribute value', priority: 'medium' },
};

/**
 * Extract accessibility audit data from Lighthouse rawAudits.
 *
 * @param rawAudits - Lighthouse rawAudits object (nullable)
 * @param lighthouseAccessibilityScore - Overall accessibility score from Lighthouse (nullable)
 * @returns Accessibility analysis result
 */
export function extractAccessibilityAudit(
  rawAudits: Record<string, unknown> | null,
  lighthouseAccessibilityScore: number | null = null
): AccessibilityResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  if (!rawAudits) {
    return {
      accessibility: {
        lighthouseScore: null,
        altTextCoverage: 0,
        ariaIssueCount: 0,
        contrastIssueCount: 0,
      },
      findings: [{
        severity: 'warning',
        code: 'BEST_A11Y_UNAVAILABLE',
        message: 'Accessibility audit data unavailable',
        details: 'Lighthouse audit did not run or failed. Accessibility could not be fully assessed.',
      }],
      recommendations: [],
    };
  }

  let ariaIssueCount = 0;
  let contrastIssueCount = 0;
  let altTextIssueCount = 0;

  // Process each accessibility audit
  for (const [auditId, meta] of Object.entries(ACCESSIBILITY_AUDITS)) {
    const audit = rawAudits[auditId] as LighthouseAudit | undefined;

    if (audit && audit.score !== null && audit.score < 1) {
      const severity = audit.score === 0 ? 'error' : 'warning';
      const itemCount = audit.details?.items?.length || 0;

      findings.push({
        severity,
        code: meta.code,
        message: meta.message + (itemCount > 0 ? ` (${itemCount} instance${itemCount > 1 ? 's' : ''})` : ''),
        details: `Lighthouse score: ${Math.round(audit.score * 100)}%`,
      });

      recommendations.push({
        priority: meta.priority,
        code: `${meta.code}_FIX`,
        message: `Fix: ${meta.message}`,
      });

      // Track specific issue counts
      if (auditId.includes('aria')) {
        ariaIssueCount += itemCount || 1;
      }
      if (auditId.includes('alt')) {
        altTextIssueCount += itemCount || 1;
      }
    }
  }

  // Check color contrast separately (already tracked in content analyzer)
  const contrastAudit = rawAudits['color-contrast'] as LighthouseAudit | undefined;
  if (contrastAudit?.details?.items) {
    contrastIssueCount = contrastAudit.details.items.length;
  }

  // Calculate alt text coverage (estimate based on image-alt audit)
  const imageAltAudit = rawAudits['image-alt'] as LighthouseAudit | undefined;
  const altTextCoverage = imageAltAudit?.score !== null
    ? Math.round((imageAltAudit?.score ?? 1) * 100)
    : 100;

  // Overall accessibility finding based on score
  if (lighthouseAccessibilityScore !== null) {
    if (lighthouseAccessibilityScore < 50) {
      findings.push({
        severity: 'error',
        code: 'BEST_A11Y_SCORE_POOR',
        message: `Poor accessibility score: ${lighthouseAccessibilityScore}/100`,
        details: 'Site has significant accessibility issues that need attention.',
      });
    } else if (lighthouseAccessibilityScore < 90) {
      findings.push({
        severity: 'warning',
        code: 'BEST_A11Y_SCORE_MODERATE',
        message: `Accessibility score needs improvement: ${lighthouseAccessibilityScore}/100`,
        details: 'Site has some accessibility issues to address.',
      });
    }
  }

  // Suppress unused variable warnings
  void altTextIssueCount;

  return {
    accessibility: {
      lighthouseScore: lighthouseAccessibilityScore,
      altTextCoverage,
      ariaIssueCount,
      contrastIssueCount,
    },
    findings,
    recommendations,
  };
}
