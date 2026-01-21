/**
 * Crawlability analyzers module.
 * Exports all crawlability-related analyzers and the orchestrator.
 */
import { analyzeInternalLinks, } from './internal-links-analyzer.js';
import { analyzeOrphanPages, } from './orphan-page-analyzer.js';
import { analyzeCrawlTraps, } from './crawl-trap-analyzer.js';
// Re-export individual analyzers and types
export { analyzeInternalLinks } from './internal-links-analyzer.js';
export { analyzeOrphanPages } from './orphan-page-analyzer.js';
export { analyzeCrawlTraps } from './crawl-trap-analyzer.js';
/**
 * Run comprehensive crawlability analysis on a page.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @param sitemapUrls - Optional array of sitemap URLs for orphan detection
 * @returns Complete crawlability analysis result
 */
export function runCrawlabilityAnalysis($, pageUrl, sitemapUrls = []) {
    // Run internal links analysis
    const internalLinksResult = analyzeInternalLinks($, pageUrl);
    // Extract linked URLs for orphan analysis
    const linkedUrls = internalLinksResult.sampleLinks.map((link) => link.url);
    // Run orphan pages analysis
    const orphanResult = analyzeOrphanPages(sitemapUrls, linkedUrls);
    // Run crawl trap analysis
    const crawlTrapResult = analyzeCrawlTraps($, pageUrl);
    // Aggregate findings and recommendations
    const findings = [
        ...internalLinksResult.findings,
        ...orphanResult.findings,
        ...crawlTrapResult.findings,
    ];
    const recommendations = [
        ...internalLinksResult.recommendations,
        ...orphanResult.recommendations,
        ...crawlTrapResult.recommendations,
    ];
    return {
        internalLinks: {
            totalLinks: internalLinksResult.totalLinks,
            uniqueLinks: internalLinksResult.uniqueLinks,
            navigationLinks: internalLinksResult.navigationLinks,
            contentLinks: internalLinksResult.contentLinks,
            nofollowLinks: internalLinksResult.nofollowLinks,
        },
        orphanPages: {
            limited: orphanResult.limited,
            potentialOrphanCount: orphanResult.potentialOrphans.length,
            sitemapUrlCount: orphanResult.sitemapUrlCount,
            linkedUrlCount: orphanResult.linkedUrlCount,
        },
        crawlTraps: {
            hasTraps: crawlTrapResult.hasTraps,
            trapCount: crawlTrapResult.trapCount,
            patternTypes: crawlTrapResult.patterns.map((p) => p.type),
        },
        findings,
        recommendations,
    };
}
//# sourceMappingURL=index.js.map