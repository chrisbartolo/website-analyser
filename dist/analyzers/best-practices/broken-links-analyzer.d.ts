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
export declare function analyzeBrokenLinks($: CheerioAPI, _pageUrl: string): BrokenLinksResult;
//# sourceMappingURL=broken-links-analyzer.d.ts.map