/**
 * SEO analyzers orchestrator.
 * Aggregates all SEO analysis results into a single SEOAnalysisResult.
 */
import { loadHtml } from '../../utils/cheerio-loader.js';
import { analyzeMetaTags } from './meta-analyzer.js';
import { analyzeOpenGraph } from './og-analyzer.js';
import { analyzeHeadings } from './heading-analyzer.js';
import { analyzeCanonical } from './canonical-analyzer.js';
import { analyzeImages } from './image-analyzer.js';
import { analyzeStructuredData } from './structured-data-analyzer.js';
import { analyzeRobotsTxt } from './robots-analyzer.js';
import { analyzeSitemap } from './sitemap-analyzer.js';
/**
 * Run comprehensive SEO analysis on a page.
 *
 * @param html - The HTML content of the page
 * @param pageUrl - The URL of the page being analyzed
 * @returns Complete SEO analysis result
 */
export async function runSEOAnalysis(html, pageUrl) {
    // Load HTML with Cheerio for DOM queries
    const $ = loadHtml(html);
    // Run HTML-based analyzers (synchronous, no external requests)
    const metaResult = analyzeMetaTags($);
    const ogResult = analyzeOpenGraph($);
    const headingsResult = analyzeHeadings($);
    const canonicalResult = analyzeCanonical($, pageUrl);
    const imagesResult = analyzeImages($);
    const structuredDataResult = analyzeStructuredData($);
    // Extract base URL for robots.txt and sitemap
    const baseUrl = new URL(pageUrl).origin;
    // Run external analyzers in parallel (may fail if network issues)
    const [robotsSettled, sitemapSettled] = await Promise.allSettled([
        analyzeRobotsTxt(baseUrl),
        analyzeSitemap(baseUrl),
    ]);
    // Extract results from settled promises (handle potential failures)
    const robotsResult = robotsSettled.status === 'fulfilled'
        ? robotsSettled.value
        : {
            exists: false,
            content: '',
            sitemaps: [],
            isAllowed: true,
            crawlDelay: null,
            findings: [
                {
                    severity: 'warning',
                    code: 'SEO_ROBOTS_ERROR',
                    message: 'Failed to analyze robots.txt',
                    details: robotsSettled.reason?.message || 'Unknown error',
                },
            ],
            recommendations: [],
        };
    const sitemapResult = sitemapSettled.status === 'fulfilled'
        ? sitemapSettled.value
        : {
            exists: false,
            url: `${baseUrl}/sitemap.xml`,
            urlCount: 0,
            sampleUrls: [],
            findings: [
                {
                    severity: 'warning',
                    code: 'SEO_SITEMAP_ERROR',
                    message: 'Failed to analyze sitemap',
                    details: sitemapSettled.reason?.message || 'Unknown error',
                },
            ],
            recommendations: [],
        };
    // Aggregate all findings and recommendations
    const findings = [
        ...metaResult.findings,
        ...ogResult.findings,
        ...headingsResult.findings,
        ...canonicalResult.findings,
        ...imagesResult.findings,
        ...structuredDataResult.findings,
        ...robotsResult.findings,
        ...sitemapResult.findings,
    ];
    const recommendations = [
        ...metaResult.recommendations,
        ...ogResult.recommendations,
        ...headingsResult.recommendations,
        ...canonicalResult.recommendations,
        ...imagesResult.recommendations,
        ...structuredDataResult.recommendations,
        ...robotsResult.recommendations,
        ...sitemapResult.recommendations,
    ];
    // Build the complete SEO analysis result
    return {
        meta: {
            title: metaResult.title,
            description: metaResult.description,
            keywords: metaResult.keywords,
            robots: metaResult.robots,
        },
        openGraph: ogResult.og,
        twitterCard: ogResult.twitter,
        headings: {
            h1Count: headingsResult.h1Count,
            h1Text: headingsResult.h1Text,
            hierarchy: headingsResult.hierarchy,
            hasProperHierarchy: headingsResult.hasProperHierarchy,
        },
        canonical: {
            url: canonicalResult.url,
            isValid: canonicalResult.isValid,
            matchesPage: canonicalResult.matchesPage,
        },
        robotsTxt: {
            exists: robotsResult.exists,
            sitemaps: robotsResult.sitemaps,
            isAllowed: robotsResult.isAllowed,
            crawlDelay: robotsResult.crawlDelay,
        },
        sitemap: {
            exists: sitemapResult.exists,
            urls: sitemapResult.sampleUrls,
            urlCount: sitemapResult.urlCount,
        },
        images: {
            total: imagesResult.total,
            withAlt: imagesResult.withAlt,
            withoutAlt: imagesResult.withoutAlt,
            altCoverage: imagesResult.altCoverage,
        },
        structuredData: {
            jsonLdBlocks: structuredDataResult.jsonLdBlocks,
            types: structuredDataResult.types,
            valid: structuredDataResult.parseErrors.length === 0,
        },
        findings,
        recommendations,
    };
}
//# sourceMappingURL=index.js.map