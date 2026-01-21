/**
 * SEO-05: robots.txt analyzer.
 * Fetches and analyzes robots.txt for crawl directives and sitemap references.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of robots.txt analysis.
 */
export interface RobotsAnalysisResult {
    /** Whether robots.txt was found */
    exists: boolean;
    /** Raw content of robots.txt */
    content: string;
    /** Sitemap URLs referenced in robots.txt */
    sitemaps: string[];
    /** Whether crawling is allowed for the given URL */
    isAllowed: boolean;
    /** Crawl delay in seconds (if specified) */
    crawlDelay: number | null;
    /** Issues discovered during analysis */
    findings: Finding[];
    /** Suggested improvements */
    recommendations: Recommendation[];
}
/**
 * Analyze robots.txt for a website.
 * @param baseUrl - The base URL of the website (e.g., https://example.com)
 * @returns robots.txt analysis result with findings and recommendations
 */
export declare function analyzeRobotsTxt(baseUrl: string): Promise<RobotsAnalysisResult>;
//# sourceMappingURL=robots-analyzer.d.ts.map