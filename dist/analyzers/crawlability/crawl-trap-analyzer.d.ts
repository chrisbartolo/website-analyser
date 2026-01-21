/**
 * CRAWL-03: Crawl trap analyzer.
 * Detects URL patterns that can trap search engine crawlers in infinite loops.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Represents a detected crawl trap pattern.
 */
export interface CrawlTrapPattern {
    /** Type of crawl trap */
    type: 'calendar' | 'pagination' | 'session-id' | 'sorting' | 'filter' | 'faceted-navigation';
    /** Description of the pattern */
    description: string;
    /** Example URLs matching the pattern */
    examples: string[];
    /** Number of URLs matching this pattern */
    count: number;
}
/**
 * Result of crawl trap analysis.
 */
export interface CrawlTrapResult {
    /** Whether any crawl traps were detected */
    hasTraps: boolean;
    /** Total number of potential trap URLs found */
    trapCount: number;
    /** Detected trap patterns */
    patterns: CrawlTrapPattern[];
    /** Issues discovered during analysis */
    findings: Finding[];
    /** Suggested improvements */
    recommendations: Recommendation[];
}
/**
 * Analyze internal links for crawl trap patterns.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @returns Crawl trap analysis result
 */
export declare function analyzeCrawlTraps($: CheerioAPI, pageUrl: string): CrawlTrapResult;
//# sourceMappingURL=crawl-trap-analyzer.d.ts.map