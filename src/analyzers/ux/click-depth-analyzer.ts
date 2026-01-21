/**
 * Click depth analyzer for user experience.
 * Implements UX-03: Measure click depth (pages reachable from current page).
 *
 * Note: This analyzer has limited=true because it only analyzes a single page.
 * True click depth analysis requires crawling the entire site.
 * We count internal vs external links as a proxy for navigation depth.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { ClickDepthData } from '../../types/analysis.js';

export interface ClickDepthResult {
  clickDepth: ClickDepthData;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Check if a URL is internal (same domain or relative path).
 */
function isInternalLink(href: string, pageUrl: string): boolean {
  // Handle empty or fragment-only links
  if (!href || href.startsWith('#')) {
    return false;
  }

  // Relative paths are internal
  if (href.startsWith('/') && !href.startsWith('//')) {
    return true;
  }

  // mailto:, tel:, javascript: are not navigation links
  if (
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('javascript:')
  ) {
    return false;
  }

  try {
    const linkUrl = new URL(href, pageUrl);
    const baseUrl = new URL(pageUrl);
    return linkUrl.hostname === baseUrl.hostname;
  } catch {
    // If URL parsing fails, treat as not internal
    return false;
  }
}

/**
 * Analyze click depth (internal links reachable from current page).
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param pageUrl - The URL of the page being analyzed
 * @returns Click depth analysis result
 */
export function analyzeClickDepth(
  $: CheerioAPI,
  pageUrl: string
): ClickDepthResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  const links = $('a[href]');
  let internalLinkCount = 0;
  let externalLinkCount = 0;
  const internalUrls = new Set<string>();

  links.each((_i, el) => {
    const href = $(el).attr('href') || '';

    if (isInternalLink(href, pageUrl)) {
      internalLinkCount++;
      // Normalize and track unique internal URLs
      try {
        const fullUrl = new URL(href, pageUrl);
        internalUrls.add(fullUrl.pathname);
      } catch {
        // Skip malformed URLs
      }
    } else if (
      href &&
      !href.startsWith('#') &&
      !href.startsWith('mailto:') &&
      !href.startsWith('tel:') &&
      !href.startsWith('javascript:')
    ) {
      externalLinkCount++;
    }
  });

  // Generate findings
  if (internalLinkCount === 0) {
    findings.push({
      severity: 'warning',
      code: 'UX_NO_INTERNAL_LINKS',
      message: 'Page has no internal links',
      details:
        'Internal links help users navigate your site and improve SEO by distributing page authority.',
    });
    recommendations.push({
      priority: 'high',
      code: 'UX_ADD_INTERNAL_LINKS',
      message: 'Add internal links to connect this page with other pages on your site',
      codeExample: `<a href="/about">About Us</a>
<a href="/services">Our Services</a>
<a href="/contact">Contact</a>`,
    });
  } else if (internalUrls.size < 3) {
    findings.push({
      severity: 'info',
      code: 'UX_FEW_INTERNAL_LINKS',
      message: `Page has only ${internalUrls.size} unique internal link destination(s)`,
      details:
        'Consider adding more internal links to improve navigation and SEO.',
    });
    recommendations.push({
      priority: 'low',
      code: 'UX_IMPROVE_INTERNAL_LINKING',
      message: 'Add more internal links to related content',
    });
  }

  // Check for too many external links relative to internal
  if (externalLinkCount > internalLinkCount * 2 && externalLinkCount > 10) {
    findings.push({
      severity: 'info',
      code: 'UX_MANY_EXTERNAL_LINKS',
      message: `Page has ${externalLinkCount} external links vs ${internalLinkCount} internal links`,
      details:
        'High ratio of external to internal links may indicate the page is sending users away from your site.',
    });
  }

  return {
    clickDepth: {
      internalLinkCount,
      externalLinkCount,
      limited: true, // Single-page analysis only
    },
    findings,
    recommendations,
  };
}
