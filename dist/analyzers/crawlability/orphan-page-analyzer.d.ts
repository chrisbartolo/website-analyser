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
 * Analyze orphan pages by comparing sitemap URLs with linked URLs.
 *
 * @param sitemapUrls - Array of URLs from the sitemap
 * @param linkedUrls - Array of internal link URLs found on the page(s)
 * @returns Orphan page analysis result
 */
export declare function analyzeOrphanPages(sitemapUrls: string[], linkedUrls: string[]): OrphanPagesResult;
//# sourceMappingURL=orphan-page-analyzer.d.ts.map