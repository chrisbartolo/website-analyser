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
 * Analyze internal links on a page.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @returns Internal links analysis result
 */
export declare function analyzeInternalLinks($: CheerioAPI, pageUrl: string): InternalLinksResult;
//# sourceMappingURL=internal-links-analyzer.d.ts.map