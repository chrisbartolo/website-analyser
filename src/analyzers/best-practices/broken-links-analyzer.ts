/**
 * Broken links analyzer for best practices.
 * Implements BEST-04: Detect broken internal links.
 *
 * NOTE: Full broken link detection requires HTTP requests to each link.
 * This implementation does static analysis only (fragment validation, mailto, tel).
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { BrokenLinksData } from '../../types/analysis.js';

export interface BrokenLinksResult {
  brokenLinks: BrokenLinksData;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Analyze internal links for potential issues.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param _pageUrl - URL of the current page (unused but kept for interface consistency)
 * @returns Broken links analysis result
 */
export function analyzeBrokenLinks(
  $: CheerioAPI,
  _pageUrl: string
): BrokenLinksResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  const links = $('a[href]');
  const checked = links.length;
  const broken: string[] = [];

  // Get all IDs on the page for fragment validation
  const pageIds = new Set<string>();
  $('[id]').each((_i, el) => {
    const id = $(el).attr('id');
    if (id) pageIds.add(id);
  });

  links.each((_i, el) => {
    const href = $(el).attr('href') || '';

    // Check for empty href
    if (href === '' || href === '#') {
      // Skip - these are often intentional (JS handlers)
      return;
    }

    // Check fragment-only links (should have matching ID)
    if (href.startsWith('#') && href.length > 1) {
      const fragmentId = href.substring(1);
      if (!pageIds.has(fragmentId)) {
        broken.push(`${href} (target ID not found)`);
      }
      return;
    }

    // Check for malformed mailto/tel
    if (href.startsWith('mailto:') && !href.includes('@')) {
      broken.push(`${href} (invalid email)`);
      return;
    }

    if (href.startsWith('tel:') && href.length < 8) {
      broken.push(`${href} (suspicious phone number)`);
      return;
    }

    // Check for javascript: links (accessibility issue)
    if (href.startsWith('javascript:')) {
      broken.push(`${href.substring(0, 30)}... (javascript: link)`);
      return;
    }

    // Check for obviously broken patterns
    if (href.includes('undefined') || href.includes('null') || href === 'undefined') {
      broken.push(`${href} (invalid URL value)`);
      return;
    }
  });

  // Generate findings
  if (broken.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'BEST_BROKEN_LINKS_DETECTED',
      message: `Found ${broken.length} potentially broken link(s)`,
      details: `Issues: ${broken.slice(0, 5).join('; ')}${broken.length > 5 ? '...' : ''}`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'BEST_FIX_BROKEN_LINKS',
      message: 'Fix or remove broken links',
      codeExample: `<!-- For fragment links, ensure target ID exists -->
<a href="#section1">Go to Section 1</a>
...
<section id="section1">...</section>

<!-- For javascript: links, use buttons -->
<button onclick="doSomething()">Action</button>`,
    });
  }

  // Note about limitation
  findings.push({
    severity: 'info',
    code: 'BEST_BROKEN_LINKS_LIMITED',
    message: 'Broken link detection limited to static analysis',
    details: `Checked ${checked} link(s) for common issues. Full HTTP validation requires multi-page crawling.`,
  });

  return {
    brokenLinks: {
      checked,
      broken,
      limited: true, // Single-page static analysis only
    },
    findings,
    recommendations,
  };
}
