/**
 * CRAWL-02: Orphan page analyzer.
 * Compares sitemap URLs with linked pages to detect orphan pages.
 *
 * Note: This is a LIMITED implementation. True orphan detection requires
 * crawling the entire site. This version only detects sitemap pages that
 * are not linked from the analyzed page.
 */

import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result of orphan page analysis.
 */
export interface OrphanPagesResult {
  /** Whether the analysis has limitations */
  limited: boolean;
  /** Explanation of limitations */
  limitationNote: string;
  /** URLs in sitemap but not found in page links */
  potentialOrphans: string[];
  /** Number of sitemap URLs analyzed */
  sitemapUrlCount: number;
  /** Number of internal links found on page */
  linkedUrlCount: number;
  /** URLs that appear in both sitemap and links */
  linkedInSitemap: number;
  /** Issues discovered during analysis */
  findings: Finding[];
  /** Suggested improvements */
  recommendations: Recommendation[];
}

/**
 * Normalize a URL for comparison.
 * Removes trailing slashes, fragments, and normalizes protocol/host.
 */
function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    // Remove fragment
    parsed.hash = '';
    // Remove trailing slash from pathname (except for root)
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }
    return parsed.href.toLowerCase();
  } catch {
    // Return as-is if parsing fails
    return url.toLowerCase().replace(/\/$/, '');
  }
}

/**
 * Analyze orphan pages by comparing sitemap URLs with linked URLs.
 *
 * @param sitemapUrls - Array of URLs from the sitemap
 * @param linkedUrls - Array of internal link URLs found on the page(s)
 * @returns Orphan page analysis result
 */
export function analyzeOrphanPages(
  sitemapUrls: string[],
  linkedUrls: string[]
): OrphanPagesResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  const limitationNote =
    'This analysis compares sitemap URLs against links found on the analyzed page(s). ' +
    'True orphan detection requires crawling the entire site. URLs marked as potential ' +
    'orphans may be linked from other pages not included in this analysis.';

  // Normalize all URLs for comparison
  const normalizedSitemap = new Set(sitemapUrls.map(normalizeUrl));
  const normalizedLinked = new Set(linkedUrls.map(normalizeUrl));

  // Find URLs in sitemap but not linked
  const potentialOrphans: string[] = [];
  for (const sitemapUrl of sitemapUrls) {
    const normalized = normalizeUrl(sitemapUrl);
    if (!normalizedLinked.has(normalized)) {
      potentialOrphans.push(sitemapUrl);
    }
  }

  // Count URLs that appear in both
  let linkedInSitemap = 0;
  for (const linkedUrl of normalizedLinked) {
    if (normalizedSitemap.has(linkedUrl)) {
      linkedInSitemap++;
    }
  }

  // Generate findings
  if (sitemapUrls.length === 0) {
    findings.push({
      severity: 'info',
      code: 'CRAWL_NO_SITEMAP_URLS',
      message: 'No sitemap URLs provided for orphan analysis',
      details:
        'Orphan page detection requires sitemap URLs to compare against linked pages.',
    });
  } else if (linkedUrls.length === 0) {
    findings.push({
      severity: 'warning',
      code: 'CRAWL_NO_LINKED_URLS',
      message: 'No internal links found for orphan analysis',
      details:
        'Without internal links to compare, all sitemap URLs appear as potential orphans.',
    });
  } else {
    const orphanPercentage =
      sitemapUrls.length > 0
        ? Math.round((potentialOrphans.length / sitemapUrls.length) * 100)
        : 0;

    if (potentialOrphans.length === 0) {
      findings.push({
        severity: 'info',
        code: 'CRAWL_NO_ORPHANS_DETECTED',
        message: 'All sitemap URLs are linked from the analyzed page(s)',
        details: `${linkedInSitemap} sitemap URLs are linked. Note: This is limited analysis.`,
      });
    } else if (orphanPercentage > 50) {
      findings.push({
        severity: 'warning',
        code: 'CRAWL_MANY_POTENTIAL_ORPHANS',
        message: `${potentialOrphans.length} of ${sitemapUrls.length} sitemap URLs (${orphanPercentage}%) may be orphans`,
        details:
          'High orphan percentage may indicate poor internal linking or single-page analysis limitation.',
      });

      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_IMPROVE_INTERNAL_LINKS',
        message: 'Review internal linking strategy to ensure all important pages are linked',
        codeExample:
          '<!-- Add contextual links to important pages -->\n' +
          '<nav class="related-pages">\n' +
          '  <a href="/page-1">Related Page 1</a>\n' +
          '  <a href="/page-2">Related Page 2</a>\n' +
          '</nav>',
      });
    } else if (potentialOrphans.length > 0) {
      findings.push({
        severity: 'info',
        code: 'CRAWL_SOME_POTENTIAL_ORPHANS',
        message: `${potentialOrphans.length} of ${sitemapUrls.length} sitemap URLs may not be linked`,
        details: `These URLs are in the sitemap but not found in page links. May be linked from other pages.`,
      });
    }

    // Check if many linked URLs are not in sitemap
    const linkedNotInSitemap = linkedUrls.filter(
      (url) => !normalizedSitemap.has(normalizeUrl(url))
    ).length;

    if (linkedNotInSitemap > sitemapUrls.length * 0.5 && linkedNotInSitemap > 5) {
      findings.push({
        severity: 'warning',
        code: 'CRAWL_LINKS_NOT_IN_SITEMAP',
        message: `${linkedNotInSitemap} linked URLs are not in the sitemap`,
        details:
          'Consider adding these pages to your sitemap for better search engine discovery.',
      });

      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_UPDATE_SITEMAP',
        message: 'Update sitemap to include all important linked pages',
      });
    }
  }

  return {
    limited: true,
    limitationNote,
    potentialOrphans: potentialOrphans.slice(0, 50), // Limit to 50 examples
    sitemapUrlCount: sitemapUrls.length,
    linkedUrlCount: linkedUrls.length,
    linkedInSitemap,
    findings,
    recommendations,
  };
}
