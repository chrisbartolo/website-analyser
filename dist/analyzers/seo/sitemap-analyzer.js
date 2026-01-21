/**
 * SEO-06: sitemap.xml analyzer.
 * Fetches and analyzes sitemap.xml for URL discovery.
 */
import Sitemapper from 'sitemapper';
/**
 * Analyze sitemap.xml for a website.
 * @param baseUrl - The base URL of the website (e.g., https://example.com)
 * @param sitemapUrl - Optional specific sitemap URL (defaults to baseUrl/sitemap.xml)
 * @returns Sitemap analysis result with findings and recommendations
 */
export async function analyzeSitemap(baseUrl, sitemapUrl) {
    const findings = [];
    const recommendations = [];
    // Determine sitemap URL
    const normalizedUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const targetUrl = sitemapUrl || `${normalizedUrl}/sitemap.xml`;
    try {
        const sitemapper = new Sitemapper({
            timeout: 10000, // 10 second timeout
            requestHeaders: {
                'User-Agent': 'WebsiteAnalyser/1.0',
            },
        });
        const result = await sitemapper.fetch(targetUrl);
        // Check if any URLs were found
        const urls = result.sites;
        const urlCount = urls.length;
        if (urlCount === 0) {
            // Sitemap exists but is empty or no URLs extracted
            findings.push({
                severity: 'warning',
                code: 'SEO_SITEMAP_EMPTY',
                message: 'Sitemap exists but contains no URLs',
                details: `The sitemap at ${targetUrl} was parsed but no URLs were found.`,
            });
            recommendations.push({
                priority: 'medium',
                code: 'SEO_POPULATE_SITEMAP',
                message: 'Add URLs to your sitemap',
                codeExample: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${normalizedUrl}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`,
            });
            return {
                exists: true,
                url: targetUrl,
                urlCount: 0,
                sampleUrls: [],
                findings,
                recommendations,
            };
        }
        // Sitemap found with URLs
        findings.push({
            severity: 'info',
            code: 'SEO_SITEMAP_FOUND',
            message: `Sitemap found with ${urlCount} URL${urlCount === 1 ? '' : 's'}`,
        });
        // Extract sample URLs (first 10)
        const sampleUrls = urls.slice(0, 10);
        // Check for potential issues
        if (urlCount > 50000) {
            findings.push({
                severity: 'warning',
                code: 'SEO_SITEMAP_TOO_LARGE',
                message: `Sitemap contains ${urlCount} URLs, exceeding the 50,000 URL limit`,
                details: 'Search engines may not process all URLs. Consider splitting into multiple sitemaps.',
            });
            recommendations.push({
                priority: 'medium',
                code: 'SEO_SPLIT_SITEMAP',
                message: 'Split sitemap into multiple files using a sitemap index',
                codeExample: `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${normalizedUrl}/sitemap-1.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${normalizedUrl}/sitemap-2.xml</loc>
  </sitemap>
</sitemapindex>`,
            });
        }
        // Report errors from sitemapper
        if (result.errors && result.errors.length > 0) {
            findings.push({
                severity: 'warning',
                code: 'SEO_SITEMAP_ERRORS',
                message: `${result.errors.length} error(s) occurred while parsing sitemap`,
                details: result.errors.map((e) => `${e.type}: ${e.url}`).join('; '),
            });
        }
        return {
            exists: true,
            url: targetUrl,
            urlCount,
            sampleUrls,
            findings,
            recommendations,
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        // Check if it's a 404-like error (sitemap not found)
        const isNotFound = errorMessage.includes('404') ||
            errorMessage.includes('not found') ||
            errorMessage.toLowerCase().includes('enotfound');
        if (isNotFound) {
            findings.push({
                severity: 'warning',
                code: 'SEO_SITEMAP_NOT_FOUND',
                message: 'sitemap.xml not found',
                details: `No sitemap found at ${targetUrl}`,
            });
            recommendations.push({
                priority: 'medium',
                code: 'SEO_CREATE_SITEMAP',
                message: 'Create a sitemap.xml to help search engines discover your pages',
                codeExample: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${normalizedUrl}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <!-- Add more URLs here -->
</urlset>`,
            });
        }
        else {
            findings.push({
                severity: 'warning',
                code: 'SEO_SITEMAP_ERROR',
                message: 'Failed to analyze sitemap',
                details: `Error: ${errorMessage}`,
            });
        }
        return {
            exists: false,
            url: targetUrl,
            urlCount: 0,
            sampleUrls: [],
            findings,
            recommendations,
        };
    }
}
//# sourceMappingURL=sitemap-analyzer.js.map