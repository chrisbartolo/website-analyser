/**
 * CRAWL-01: Internal links analyzer.
 * Analyzes internal link structure to assess crawlability and link equity distribution.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Represents an internal link found on the page.
 */
export interface InternalLink {
  /** The href URL of the link */
  url: string;
  /** The anchor text of the link */
  text: string;
  /** Whether the link is in navigation (nav, header, footer) */
  isNavigation: boolean;
  /** Whether the link has nofollow attribute */
  isNofollow: boolean;
}

/**
 * Result of internal links analysis.
 */
export interface InternalLinksResult {
  /** Total number of internal links */
  totalLinks: number;
  /** Number of unique internal link URLs */
  uniqueLinks: number;
  /** Number of navigation links */
  navigationLinks: number;
  /** Number of content links (non-navigation) */
  contentLinks: number;
  /** Number of links with nofollow */
  nofollowLinks: number;
  /** Sample internal links (first 20) */
  sampleLinks: InternalLink[];
  /** Issues discovered during analysis */
  findings: Finding[];
  /** Suggested improvements */
  recommendations: Recommendation[];
}

/**
 * Check if a URL is internal relative to the base URL.
 */
function isInternalUrl(href: string, baseUrl: string): boolean {
  if (!href) return false;

  // Skip non-http links (javascript:, mailto:, tel:, #, etc.)
  if (
    href.startsWith('javascript:') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#') ||
    href.startsWith('data:')
  ) {
    return false;
  }

  try {
    const base = new URL(baseUrl);

    // Relative URLs are internal
    if (href.startsWith('/') && !href.startsWith('//')) {
      return true;
    }

    // Check if same origin
    const linkUrl = new URL(href, baseUrl);
    return linkUrl.hostname === base.hostname;
  } catch {
    // Invalid URL, skip
    return false;
  }
}

/**
 * Check if an element is within navigation context.
 */
function isInNavigationContext($element: ReturnType<CheerioAPI>): boolean {
  // Check if the element or any parent is nav, header, footer, or has nav-related class/role
  const parents = $element.parentsUntil('body').addBack();

  for (let i = 0; i < parents.length; i++) {
    const el = parents.eq(i);
    const tagName = el.prop('tagName')?.toLowerCase() || '';
    const role = el.attr('role')?.toLowerCase() || '';
    const className = el.attr('class')?.toLowerCase() || '';

    // Check tag names
    if (tagName === 'nav' || tagName === 'header' || tagName === 'footer') {
      return true;
    }

    // Check ARIA roles
    if (role === 'navigation' || role === 'banner' || role === 'contentinfo') {
      return true;
    }

    // Check common navigation class patterns
    if (
      className.includes('nav') ||
      className.includes('menu') ||
      className.includes('header') ||
      className.includes('footer') ||
      className.includes('sidebar')
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Check if a link has nofollow attribute.
 */
function hasNofollow($element: ReturnType<CheerioAPI>): boolean {
  const rel = $element.attr('rel')?.toLowerCase() || '';
  return rel.includes('nofollow');
}

/**
 * Analyze internal links on a page.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @returns Internal links analysis result
 */
export function analyzeInternalLinks(
  $: CheerioAPI,
  pageUrl: string
): InternalLinksResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const links: InternalLink[] = [];
  const uniqueUrls = new Set<string>();

  // Find all anchor tags
  $('a[href]').each((_, element) => {
    const $el = $(element);
    const href = $el.attr('href');

    if (!href || !isInternalUrl(href, pageUrl)) {
      return;
    }

    // Normalize the URL
    let normalizedUrl: string;
    try {
      const fullUrl = new URL(href, pageUrl);
      // Remove hash and normalize
      fullUrl.hash = '';
      normalizedUrl = fullUrl.href;
    } catch {
      return;
    }

    const text = $el.text().trim() || $el.attr('aria-label') || '';
    const isNavigation = isInNavigationContext($el);
    const isNofollow = hasNofollow($el);

    uniqueUrls.add(normalizedUrl);

    links.push({
      url: normalizedUrl,
      text: text.substring(0, 100), // Limit text length
      isNavigation,
      isNofollow,
    });
  });

  // Calculate statistics
  const totalLinks = links.length;
  const uniqueLinks = uniqueUrls.size;
  const navigationLinks = links.filter((l) => l.isNavigation).length;
  const contentLinks = links.filter((l) => !l.isNavigation).length;
  const nofollowLinks = links.filter((l) => l.isNofollow).length;

  // Generate findings
  if (totalLinks === 0) {
    findings.push({
      severity: 'warning',
      code: 'CRAWL_NO_INTERNAL_LINKS',
      message: 'No internal links found on the page',
      details:
        'Internal links are essential for search engine crawlers to discover other pages on your site.',
    });

    recommendations.push({
      priority: 'high',
      code: 'CRAWL_ADD_INTERNAL_LINKS',
      message: 'Add internal links to help search engines discover your content',
      codeExample: '<a href="/about">About Us</a>\n<a href="/products">Our Products</a>',
    });
  } else {
    findings.push({
      severity: 'info',
      code: 'CRAWL_INTERNAL_LINKS_FOUND',
      message: `Found ${totalLinks} internal links (${uniqueLinks} unique)`,
      details: `Navigation: ${navigationLinks}, Content: ${contentLinks}`,
    });

    // Check for low content link ratio
    if (contentLinks === 0 && totalLinks > 0) {
      findings.push({
        severity: 'warning',
        code: 'CRAWL_NO_CONTENT_LINKS',
        message: 'All internal links are in navigation areas',
        details:
          'Consider adding contextual links within your main content to improve link equity distribution.',
      });

      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_ADD_CONTENT_LINKS',
        message:
          'Add internal links within your page content, not just navigation',
        codeExample:
          '<p>Learn more about our <a href="/services">services</a> and <a href="/pricing">pricing</a>.</p>',
      });
    }

    // Check for excessive nofollow on internal links
    if (nofollowLinks > totalLinks * 0.5 && nofollowLinks > 5) {
      findings.push({
        severity: 'warning',
        code: 'CRAWL_EXCESSIVE_NOFOLLOW',
        message: `${nofollowLinks} of ${totalLinks} internal links have nofollow`,
        details:
          'Using nofollow on internal links prevents link equity from flowing to those pages.',
      });

      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_REDUCE_NOFOLLOW',
        message:
          'Remove nofollow from internal links unless there is a specific reason to prevent crawling',
      });
    }

    // Check for duplicate links
    if (totalLinks > uniqueLinks * 2) {
      findings.push({
        severity: 'info',
        code: 'CRAWL_DUPLICATE_LINKS',
        message: `${totalLinks - uniqueLinks} duplicate internal link URLs found`,
        details:
          'Multiple links to the same page is normal (e.g., nav + content links), but excessive duplication may dilute link context.',
      });
    }
  }

  // Return sample links (first 20)
  const sampleLinks = links.slice(0, 20);

  return {
    totalLinks,
    uniqueLinks,
    navigationLinks,
    contentLinks,
    nofollowLinks,
    sampleLinks,
    findings,
    recommendations,
  };
}
