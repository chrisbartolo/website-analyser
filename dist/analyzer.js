/**
 * Main analysis orchestrator.
 * Coordinates all 9 analyzer categories: SEO, Performance, Security,
 * Mobile, UX, Content, Best Practices, Responsiveness, and Crawlability.
 */
import { runSEOAnalysis } from './analyzers/seo/index.js';
import { runLighthouseAudit, analyzeImageOptimization, analyzeBlockingResources, fetchPageSpeedInsights, } from './analyzers/performance/index.js';
import { analyzeSSL, analyzeSecurityHeaders, analyzeMixedContent, analyzeCookies, } from './analyzers/security/index.js';
import { runMobileAnalysis } from './analyzers/mobile/index.js';
import { runUXAnalysis } from './analyzers/ux/index.js';
import { runContentAnalysis } from './analyzers/content/index.js';
import { runBestPracticesAnalysis } from './analyzers/best-practices/index.js';
import { runResponsivenessAnalysis } from './analyzers/responsiveness/index.js';
import { runCrawlabilityAnalysis } from './analyzers/crawlability/index.js';
import { loadHtml } from './utils/cheerio-loader.js';
/**
 * Run comprehensive website analysis.
 *
 * @param options - Analysis options including browser, page, and URL
 * @returns Complete analysis result with SEO, Performance, and Security findings
 */
export async function runAnalysis(options) {
    const { browser, page, url, html, responseHeaders, cookies, requests, apiKey, finalUrl, redirectHistory } = options;
    const analyzedAt = new Date();
    // Extract hostname for SSL check
    const hostname = new URL(url).hostname;
    const pageIsHttps = url.toLowerCase().startsWith('https://');
    // Run all analyses in parallel
    const [seoResult, lighthouseResult, sslResult, headersResult, mixedContentResult, cookiesResult] = await Promise.all([
        // SEO Analysis
        runSEOAnalysis(html, url).catch((error) => {
            console.error('SEO analysis failed:', error);
            return null;
        }),
        // Performance: Lighthouse audit
        runLighthouseAudit(browser, url).catch((error) => {
            console.error('Lighthouse audit failed:', error);
            return null;
        }),
        // Security: SSL check
        analyzeSSL(hostname).catch((error) => {
            console.error('SSL analysis failed:', error);
            return {
                valid: false,
                daysRemaining: 0,
                validFrom: '',
                validTo: '',
                issuer: null,
                findings: [
                    {
                        severity: 'error',
                        code: 'SEC_SSL_CHECK_FAILED',
                        message: 'Failed to check SSL certificate',
                        details: error instanceof Error ? error.message : String(error),
                    },
                ],
                recommendations: [],
            };
        }),
        // Security: Headers analysis
        Promise.resolve(analyzeSecurityHeaders(responseHeaders)),
        // Security: Mixed content analysis
        Promise.resolve(analyzeMixedContent(url, requests)),
        // Security: Cookie analysis
        Promise.resolve(analyzeCookies(cookies, pageIsHttps)),
    ]);
    // Run image optimization and blocking resources analysis if Lighthouse succeeded
    let imageOptResult = null;
    let blockingResult = null;
    if (lighthouseResult?.rawAudits) {
        imageOptResult = analyzeImageOptimization(lighthouseResult.rawAudits);
        blockingResult = analyzeBlockingResources(lighthouseResult.rawAudits);
    }
    // Optionally fetch PageSpeed Insights (if API key provided)
    let pageSpeedResult = null;
    if (apiKey) {
        try {
            pageSpeedResult = await fetchPageSpeedInsights(url, apiKey);
        }
        catch (error) {
            console.error('PageSpeed Insights failed:', error);
        }
    }
    // Build Performance result
    let performance = null;
    if (lighthouseResult) {
        const perfFindings = [...lighthouseResult.findings];
        const perfRecommendations = [...lighthouseResult.recommendations];
        if (imageOptResult) {
            perfFindings.push(...imageOptResult.findings);
            perfRecommendations.push(...imageOptResult.recommendations);
        }
        if (blockingResult) {
            perfFindings.push(...blockingResult.findings);
            perfRecommendations.push(...blockingResult.recommendations);
        }
        if (pageSpeedResult) {
            perfFindings.push(...pageSpeedResult.findings);
            // PageSpeedInsights only provides findings, not recommendations
        }
        performance = {
            scores: lighthouseResult.scores,
            coreWebVitals: lighthouseResult.coreWebVitals,
            loadMetrics: lighthouseResult.loadMetrics,
            images: imageOptResult
                ? {
                    total: imageOptResult.images.length,
                    optimized: imageOptResult.images.length - imageOptResult.oversizedCount,
                    unoptimized: imageOptResult.oversizedCount,
                    oversized: imageOptResult.images
                        .filter((img) => img.isOversized)
                        .map((img) => ({
                        url: img.url,
                        size: img.size,
                        width: img.width,
                        height: img.height,
                    })),
                }
                : { total: 0, optimized: 0, unoptimized: 0, oversized: [] },
            blockingResources: blockingResult
                ? {
                    css: blockingResult.css.map((r) => ({
                        url: r.url,
                        transferSize: r.transferSize,
                    })),
                    js: blockingResult.js.map((r) => ({
                        url: r.url,
                        transferSize: r.transferSize,
                    })),
                    total: blockingResult.css.length + blockingResult.js.length,
                }
                : { css: [], js: [], total: 0 },
            findings: perfFindings,
            recommendations: perfRecommendations,
        };
    }
    // Build Security result
    const securityFindings = [
        ...sslResult.findings,
        ...headersResult.findings,
        ...mixedContentResult.findings,
        ...cookiesResult.findings,
    ];
    const securityRecommendations = [
        ...sslResult.recommendations,
        ...headersResult.recommendations,
        ...mixedContentResult.recommendations,
        ...cookiesResult.recommendations,
    ];
    const security = {
        ssl: {
            valid: sslResult.valid,
            daysRemaining: sslResult.daysRemaining,
            validFrom: sslResult.validFrom || null,
            validTo: sslResult.validTo || null,
            issuer: sslResult.issuer,
        },
        https: {
            enforced: pageIsHttps,
            redirectsToHttps: pageIsHttps, // Simplified - would need actual redirect check
        },
        mixedContent: {
            found: mixedContentResult.mixedContentFound,
            resources: mixedContentResult.resources,
        },
        headers: {
            present: headersResult.present,
            missing: headersResult.missing,
            configured: Object.keys(headersResult.present),
        },
        cookies: {
            total: cookiesResult.total,
            secure: cookiesResult.secure,
            httpOnly: cookiesResult.httpOnly,
            sameSite: cookiesResult.sameSite.strict + cookiesResult.sameSite.lax,
            insecure: cookiesResult.insecureCookies,
        },
        findings: securityFindings,
        recommendations: securityRecommendations,
    };
    // Load HTML with Cheerio for the new analyzers
    const $ = loadHtml(html);
    // Get rawAudits and accessibilityScore from Lighthouse if available
    const rawAudits = lighthouseResult?.rawAudits || null;
    const accessibilityScore = lighthouseResult?.scores?.accessibility ?? null;
    // Run Mobile analysis
    let mobileResult = null;
    try {
        mobileResult = runMobileAnalysis($, rawAudits ?? undefined);
    }
    catch (error) {
        console.error('Mobile analysis failed:', error);
    }
    // Run UX analysis
    let uxResult = null;
    try {
        uxResult = runUXAnalysis(html, url);
    }
    catch (error) {
        console.error('UX analysis failed:', error);
    }
    // Run Content analysis
    let contentResult = null;
    try {
        contentResult = runContentAnalysis($, html, rawAudits);
    }
    catch (error) {
        console.error('Content analysis failed:', error);
    }
    // Run Best Practices analysis
    let bestPracticesResult = null;
    try {
        bestPracticesResult = runBestPracticesAnalysis({
            $,
            pageUrl: url,
            rawAudits,
            accessibilityScore,
            finalUrl: finalUrl || url,
            redirectHistory: redirectHistory || [],
        });
    }
    catch (error) {
        console.error('Best practices analysis failed:', error);
    }
    // Run Responsiveness analysis (async - requires Puppeteer page)
    let responsivenessResult = null;
    try {
        responsivenessResult = await runResponsivenessAnalysis(page);
    }
    catch (error) {
        console.error('Responsiveness analysis failed:', error);
    }
    // Run Crawlability analysis
    let crawlabilityResult = null;
    try {
        // Pass sitemap URLs from SEO result if available
        const sitemapUrls = seoResult?.sitemap?.urls || [];
        crawlabilityResult = runCrawlabilityAnalysis($, url, sitemapUrls);
    }
    catch (error) {
        console.error('Crawlability analysis failed:', error);
    }
    // Calculate summary from all 9 categories
    const allFindings = [
        ...(seoResult?.findings || []),
        ...(performance?.findings || []),
        ...securityFindings,
        ...(mobileResult?.findings || []),
        ...(uxResult?.findings || []),
        ...(contentResult?.findings || []),
        ...(bestPracticesResult?.findings || []),
        ...(responsivenessResult?.findings || []),
        ...(crawlabilityResult?.findings || []),
    ];
    const summary = {
        totalFindings: allFindings.length,
        errors: allFindings.filter((f) => f.severity === 'error').length,
        warnings: allFindings.filter((f) => f.severity === 'warning').length,
        infos: allFindings.filter((f) => f.severity === 'info').length,
    };
    return {
        url,
        analyzedAt,
        seo: seoResult,
        performance,
        security,
        mobile: mobileResult,
        ux: uxResult,
        content: contentResult,
        bestPractices: bestPracticesResult,
        responsiveness: responsivenessResult,
        crawlability: crawlabilityResult,
        summary,
    };
}
//# sourceMappingURL=analyzer.js.map