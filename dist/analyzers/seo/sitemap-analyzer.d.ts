/**
 * SEO-06: sitemap.xml analyzer.
 * Fetches and analyzes sitemap.xml for URL discovery.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of sitemap.xml analysis.
 */
export interface SitemapAnalysisResult {
    /** Whether sitemap was found */
    exists: boolean;
    /** URL of the sitemap analyzed */
    url: string;
    /** Total number of URLs in the sitemap */
    urlCount: number;
    /** Sample URLs from the sitemap (max 10) */
    sampleUrls: string[];
    /** Issues discovered during analysis */
    findings: Finding[];
    /** Suggested improvements */
    recommendations: Recommendation[];
}
/**
 * Analyze sitemap.xml for a website.
 * @param baseUrl - The base URL of the website (e.g., https://example.com)
 * @param sitemapUrl - Optional specific sitemap URL (defaults to baseUrl/sitemap.xml)
 * @returns Sitemap analysis result with findings and recommendations
 */
export declare function analyzeSitemap(baseUrl: string, sitemapUrl?: string): Promise<SitemapAnalysisResult>;
//# sourceMappingURL=sitemap-analyzer.d.ts.map