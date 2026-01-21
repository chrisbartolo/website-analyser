/**
 * Crawlability analyzers module.
 * Exports all crawlability-related analyzers and the orchestrator.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
export { analyzeInternalLinks } from './internal-links-analyzer.js';
export type { InternalLinksResult, InternalLink } from './internal-links-analyzer.js';
export { analyzeOrphanPages } from './orphan-page-analyzer.js';
export type { OrphanPagesResult } from './orphan-page-analyzer.js';
export { analyzeCrawlTraps } from './crawl-trap-analyzer.js';
export type { CrawlTrapResult, CrawlTrapPattern } from './crawl-trap-analyzer.js';
/**
 * Complete crawlability analysis result.
 */
export interface CrawlabilityAnalysisResult {
    /** Internal links analysis */
    internalLinks: {
        totalLinks: number;
        uniqueLinks: number;
        navigationLinks: number;
        contentLinks: number;
        nofollowLinks: number;
    };
    /** Orphan pages analysis (limited) */
    orphanPages: {
        limited: boolean;
        potentialOrphanCount: number;
        sitemapUrlCount: number;
        linkedUrlCount: number;
    };
    /** Crawl trap analysis */
    crawlTraps: {
        hasTraps: boolean;
        trapCount: number;
        patternTypes: string[];
    };
    /** Aggregated findings */
    findings: Finding[];
    /** Aggregated recommendations */
    recommendations: Recommendation[];
}
/**
 * Run comprehensive crawlability analysis on a page.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @param sitemapUrls - Optional array of sitemap URLs for orphan detection
 * @returns Complete crawlability analysis result
 */
export declare function runCrawlabilityAnalysis($: CheerioAPI, pageUrl: string, sitemapUrls?: string[]): CrawlabilityAnalysisResult;
//# sourceMappingURL=index.d.ts.map