/**
 * Keyboard navigation analyzer for best practices.
 * Implements BEST-03: Test keyboard navigation support.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { KeyboardNavData } from '../../types/analysis.js';

export interface KeyboardNavResult {
  keyboard: KeyboardNavData;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Analyze keyboard navigation support on the page.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param rawAudits - Lighthouse rawAudits for tabindex audit (nullable)
 * @returns Keyboard navigation analysis result
 */
export function analyzeKeyboardNav(
  $: CheerioAPI,
  rawAudits: Record<string, unknown> | null
): KeyboardNavResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Check for skip link (accessibility best practice)
  const skipLinks = $('a[href^="#"]').filter((_i, el) => {
    const text = $(el).text().toLowerCase();
    const href = $(el).attr('href') || '';
    return (
      text.includes('skip') ||
      text.includes('jump to') ||
      href.includes('main') ||
      href.includes('content')
    );
  });
  const skipLinkExists = skipLinks.length > 0;

  // Count focusable elements
  const focusableSelectors = [
    'a[href]',
    'button',
    'input:not([type="hidden"])',
    'select',
    'textarea',
    '[tabindex]:not([tabindex="-1"])',
    'details',
    'summary',
    '[contenteditable="true"]',
  ];
  const focusableElements = $(focusableSelectors.join(', '));
  const focusableCount = focusableElements.length;

  // Check for positive tabindex (anti-pattern)
  let tabIndexIssues = 0;
  $('[tabindex]').each((_i, el) => {
    const tabindex = parseInt($(el).attr('tabindex') || '0', 10);
    if (tabindex > 0) {
      tabIndexIssues++;
    }
  });

  // Also check Lighthouse tabindex audit if available
  if (rawAudits) {
    const tabindexAudit = rawAudits['tabindex'] as { score: number | null; details?: { items?: unknown[] } } | undefined;
    if (tabindexAudit && tabindexAudit.score !== null && tabindexAudit.score < 1) {
      tabIndexIssues += tabindexAudit.details?.items?.length || 1;
    }
  }

  // Generate findings
  if (!skipLinkExists) {
    findings.push({
      severity: 'info',
      code: 'BEST_NO_SKIP_LINK',
      message: 'No skip link found',
      details: 'Skip links help keyboard users bypass repetitive navigation.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'BEST_ADD_SKIP_LINK',
      message: 'Add a skip link to main content',
      codeExample: `<!-- First focusable element in body -->
<a href="#main-content" class="skip-link">Skip to main content</a>

<!-- Main content with matching ID -->
<main id="main-content">...</main>

<style>
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  padding: 8px;
  background: #000;
  color: #fff;
  z-index: 100;
}
.skip-link:focus {
  top: 0;
}
</style>`,
    });
  }

  if (tabIndexIssues > 0) {
    findings.push({
      severity: 'warning',
      code: 'BEST_POSITIVE_TABINDEX',
      message: `Found ${tabIndexIssues} element(s) with positive tabindex`,
      details: 'Positive tabindex values disrupt natural tab order. Use tabindex="0" or "-1" instead.',
    });
    recommendations.push({
      priority: 'high',
      code: 'BEST_FIX_TABINDEX',
      message: 'Remove positive tabindex values',
      codeExample: `<!-- Bad: disrupts natural tab order -->
<button tabindex="5">Click me</button>

<!-- Good: follows document order -->
<button tabindex="0">Click me</button>

<!-- Good: programmatically focusable but not in tab order -->
<div tabindex="-1">Focus target</div>`,
    });
  }

  // Check for focusable elements with no accessible name
  const buttonsWithoutText = $('button').filter((_i, el) => {
    const text = $(el).text().trim();
    const ariaLabel = $(el).attr('aria-label');
    const ariaLabelledby = $(el).attr('aria-labelledby');
    const title = $(el).attr('title');
    return !text && !ariaLabel && !ariaLabelledby && !title;
  });

  if (buttonsWithoutText.length > 0) {
    findings.push({
      severity: 'error',
      code: 'BEST_BUTTONS_NO_TEXT',
      message: `${buttonsWithoutText.length} button(s) have no accessible text`,
      details: 'Buttons must have visible text or aria-label for screen readers.',
    });
  }

  if (focusableCount === 0) {
    findings.push({
      severity: 'warning',
      code: 'BEST_NO_FOCUSABLE_ELEMENTS',
      message: 'Page has no focusable elements',
      details: 'Keyboard users cannot interact with this page.',
    });
  }

  return {
    keyboard: {
      tabIndexIssues,
      focusableCount,
      skipLinkExists,
    },
    findings,
    recommendations,
  };
}
