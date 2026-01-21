/**
 * UX-02: Link visibility analyzer.
 * Analyzes link styling, discoverability, and generic text patterns.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Generic link text patterns to flag.
 * These provide poor context for screen readers and SEO.
 */
const GENERIC_LINK_PATTERNS = [
  /^click here$/i,
  /^here$/i,
  /^read more$/i,
  /^learn more$/i,
  /^more$/i,
  /^continue$/i,
  /^go$/i,
  /^link$/i,
  /^this link$/i,
  /^click$/i,
  /^details$/i,
  /^info$/i,
  /^download$/i,
];

/**
 * Individual link analysis entry.
 */
export interface LinkEntry {
  /** Link text content */
  text: string;
  /** Link href attribute */
  href: string;
  /** Whether link text is generic/non-descriptive */
  hasGenericText: boolean;
  /** Whether link has title attribute */
  hasTitle: boolean;
  /** Whether link has aria-label */
  hasAriaLabel: boolean;
}

/**
 * Result of link visibility analysis.
 */
export interface LinkVisibilityAnalysisResult {
  /** Total number of links found */
  totalLinks: number;
  /** Number of links with generic/non-descriptive text */
  genericTextCount: number;
  /** Links using generic text patterns (max 10) */
  genericTextLinks: LinkEntry[];
  /** Number of empty links (no text, no aria-label) */
  emptyLinkCount: number;
  /** Number of links with title attribute */
  withTitle: number;
  /** Number of links with aria-label */
  withAriaLabel: number;
  /** Number of links that open in new window */
  newWindowLinks: number;
  /** Links that open in new window without warning */
  newWindowWithoutWarning: LinkEntry[];
  /** Analysis findings */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Check if link text matches generic patterns.
 */
function isGenericText(text: string): boolean {
  const trimmedText = text.trim().toLowerCase();

  // Empty or whitespace only
  if (!trimmedText) {
    return false; // Empty links are handled separately
  }

  return GENERIC_LINK_PATTERNS.some((pattern) => pattern.test(trimmedText));
}

/**
 * Check if link opening in new window has proper warning.
 */
function hasNewWindowWarning(
  $link: ReturnType<CheerioAPI>,
  text: string,
  ariaLabel: string | undefined
): boolean {
  // Check for visual indicator in text
  const textIndicators = [
    'new window',
    'new tab',
    'opens in',
    'external',
    '(external)',
  ];
  const combinedText = `${text} ${ariaLabel || ''}`.toLowerCase();

  if (textIndicators.some((indicator) => combinedText.includes(indicator))) {
    return true;
  }

  // Check for sr-only span or similar
  const srOnlyText = $link.find('.sr-only, .visually-hidden').text();
  if (srOnlyText && textIndicators.some((ind) => srOnlyText.includes(ind))) {
    return true;
  }

  // Check for external link icon with aria-label
  const icon = $link.find('svg, img, [class*="icon"]');
  if (icon.length > 0 && icon.attr('aria-label')?.includes('external')) {
    return true;
  }

  return false;
}

/**
 * Analyze link visibility and discoverability in an HTML document.
 * Checks for generic text, empty links, new window behavior.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Link visibility analysis result with findings and recommendations
 */
export function analyzeLinkVisibility(
  $: CheerioAPI
): LinkVisibilityAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const genericTextLinks: LinkEntry[] = [];
  const newWindowWithoutWarning: LinkEntry[] = [];

  const links = $('a');
  const totalLinks = links.length;
  let genericTextCount = 0;
  let emptyLinkCount = 0;
  let withTitle = 0;
  let withAriaLabel = 0;
  let newWindowLinks = 0;

  links.each((_index, element) => {
    const $link = $(element);
    const text = $link.text().trim();
    const href = $link.attr('href') || '';
    const title = $link.attr('title');
    const ariaLabel = $link.attr('aria-label');
    const target = $link.attr('target');
    const rel = $link.attr('rel') || '';

    // Count attributes
    if (title) withTitle++;
    if (ariaLabel) withAriaLabel++;

    // Check for empty links
    const hasVisibleText = text.length > 0;
    const hasAriaLabelText = ariaLabel && ariaLabel.trim().length > 0;
    const hasImage = $link.find('img[alt]').length > 0;
    const hasSvgTitle = $link.find('svg title').length > 0;

    if (!hasVisibleText && !hasAriaLabelText && !hasImage && !hasSvgTitle) {
      emptyLinkCount++;
    }

    // Check for generic text
    const effectiveText = ariaLabel || text;
    if (isGenericText(effectiveText)) {
      genericTextCount++;
      if (genericTextLinks.length < 10) {
        genericTextLinks.push({
          text,
          href,
          hasGenericText: true,
          hasTitle: !!title,
          hasAriaLabel: !!ariaLabel,
        });
      }
    }

    // Check for new window/tab
    if (target === '_blank') {
      newWindowLinks++;

      // Check if it has proper warning
      const hasWarning = hasNewWindowWarning($link, text, ariaLabel);
      const hasNoopener = rel.includes('noopener') || rel.includes('noreferrer');

      if (!hasWarning && newWindowWithoutWarning.length < 10) {
        newWindowWithoutWarning.push({
          text,
          href,
          hasGenericText: isGenericText(text),
          hasTitle: !!title,
          hasAriaLabel: !!ariaLabel,
        });
      }

      // Security check for noopener
      if (!hasNoopener && href.startsWith('http')) {
        // Note: This is a security concern but minor for UX analysis
        // Could be flagged in security analyzer
      }
    }
  });

  // Generate findings

  // No links found
  if (totalLinks === 0) {
    findings.push({
      severity: 'info',
      code: 'UX_NO_LINKS',
      message: 'No links found on the page',
    });
  }

  // Empty links
  if (emptyLinkCount > 0) {
    findings.push({
      severity: 'error',
      code: 'UX_EMPTY_LINKS',
      message: `Found ${emptyLinkCount} empty link(s) without accessible text`,
      details:
        'Links without text or aria-label are inaccessible to screen readers and provide no context.',
    });
    recommendations.push({
      priority: 'high',
      code: 'UX_FIX_EMPTY_LINKS',
      message: 'Add descriptive text or aria-label to all links',
      codeExample: `<!-- Good: Descriptive link text -->
<a href="/products">View our products</a>

<!-- Good: Image link with alt -->
<a href="/home"><img src="logo.png" alt="Home"></a>

<!-- Good: Icon link with aria-label -->
<a href="/search" aria-label="Search">
  <svg>...</svg>
</a>`,
    });
  }

  // Generic link text
  if (genericTextCount > 0) {
    const severity =
      genericTextCount > totalLinks * 0.2 ? 'warning' : 'info';
    findings.push({
      severity,
      code: 'UX_GENERIC_LINK_TEXT',
      message: `Found ${genericTextCount} link(s) with generic text`,
      details: `Links like "click here" or "read more" don't describe the destination. Examples: ${genericTextLinks.slice(0, 3).map((l) => `"${l.text}"`).join(', ')}`,
    });
    recommendations.push({
      priority: severity === 'warning' ? 'high' : 'medium',
      code: 'UX_IMPROVE_LINK_TEXT',
      message: 'Use descriptive link text that explains the destination',
      codeExample: `<!-- Bad -->
<a href="/pricing">Click here</a> to see pricing.

<!-- Good -->
<a href="/pricing">View our pricing plans</a>

<!-- Bad -->
To learn about our services, <a href="/services">read more</a>.

<!-- Good -->
<a href="/services">Learn about our services</a>`,
    });
  }

  // Links opening in new window without warning
  if (newWindowWithoutWarning.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'UX_NEW_WINDOW_NO_WARNING',
      message: `${newWindowWithoutWarning.length} link(s) open in new window without clear indication`,
      details:
        'Users should be warned when links open in new windows, especially for accessibility.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'UX_ADD_NEW_WINDOW_WARNING',
      message: 'Add visual and accessible indication for links opening in new windows',
      codeExample: `<a href="https://example.com" target="_blank" rel="noopener">
  External Site
  <span class="sr-only">(opens in new window)</span>
  <svg aria-hidden="true"><!-- external link icon --></svg>
</a>`,
    });
  }

  // Good practices
  if (totalLinks > 0 && emptyLinkCount === 0 && genericTextCount === 0) {
    findings.push({
      severity: 'info',
      code: 'UX_LINK_TEXT_GOOD',
      message: 'All links have descriptive, accessible text',
    });
  }

  return {
    totalLinks,
    genericTextCount,
    genericTextLinks,
    emptyLinkCount,
    withTitle,
    withAriaLabel,
    newWindowLinks,
    newWindowWithoutWarning,
    findings,
    recommendations,
  };
}
