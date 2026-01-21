/**
 * SEO-05: robots.txt analyzer.
 * Fetches and analyzes robots.txt for crawl directives and sitemap references.
 */

import * as robotsParserModule from 'robots-parser';
import type { Finding, Recommendation } from '../../types/findings.js';

// Robot interface from robots-parser
interface Robot {
  isAllowed(url: string, ua?: string): boolean | undefined;
  isDisallowed(url: string, ua?: string): boolean | undefined;
  getCrawlDelay(ua?: string): number | undefined;
  getSitemaps(): string[];
}

// Handle robots-parser CJS/ESM interop
const robotsParser = (
  'default' in robotsParserModule
    ? (robotsParserModule as unknown as { default: (url: string, robotstxt: string) => Robot }).default
    : robotsParserModule as unknown as (url: string, robotstxt: string) => Robot
);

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
export async function analyzeRobotsTxt(baseUrl: string): Promise<RobotsAnalysisResult> {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Normalize base URL
  const normalizedUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const robotsUrl = `${normalizedUrl}/robots.txt`;

  try {
    const response = await fetch(robotsUrl);

    // Handle 404 - robots.txt not found (not an error, just a finding)
    if (response.status === 404) {
      findings.push({
        severity: 'warning',
        code: 'SEO_ROBOTS_NOT_FOUND',
        message: 'robots.txt file not found',
        details: 'Search engines will assume all pages can be crawled. Consider adding a robots.txt for explicit control.',
      });

      recommendations.push({
        priority: 'medium',
        code: 'SEO_CREATE_ROBOTS',
        message: 'Create a robots.txt file to control search engine crawling',
        codeExample: `# Example robots.txt
User-agent: *
Allow: /

# Reference your sitemap
Sitemap: ${normalizedUrl}/sitemap.xml`,
      });

      return {
        exists: false,
        content: '',
        sitemaps: [],
        isAllowed: true,
        crawlDelay: null,
        findings,
        recommendations,
      };
    }

    // Handle other HTTP errors
    if (!response.ok) {
      findings.push({
        severity: 'warning',
        code: 'SEO_ROBOTS_FETCH_ERROR',
        message: `Failed to fetch robots.txt (HTTP ${response.status})`,
        details: `The server returned an error when fetching ${robotsUrl}`,
      });

      return {
        exists: false,
        content: '',
        sitemaps: [],
        isAllowed: true,
        crawlDelay: null,
        findings,
        recommendations,
      };
    }

    const content = await response.text();

    // Parse robots.txt
    const robots = robotsParser(robotsUrl, content);

    // Get sitemaps
    const sitemaps = robots.getSitemaps();

    // Check if main URL is allowed
    const isAllowed = robots.isAllowed(normalizedUrl, '*') !== false;

    // Get crawl delay
    const crawlDelay = robots.getCrawlDelay('*') ?? null;

    // Generate findings
    findings.push({
      severity: 'info',
      code: 'SEO_ROBOTS_FOUND',
      message: 'robots.txt file found and parsed',
    });

    if (!isAllowed) {
      findings.push({
        severity: 'error',
        code: 'SEO_ROBOTS_DISALLOW_ROOT',
        message: 'robots.txt disallows crawling of the homepage',
        details: 'This may prevent search engines from indexing your site.',
      });

      recommendations.push({
        priority: 'high',
        code: 'SEO_FIX_ROBOTS_ALLOW',
        message: 'Update robots.txt to allow crawling of important pages',
      });
    }

    if (sitemaps.length === 0) {
      findings.push({
        severity: 'info',
        code: 'SEO_ROBOTS_NO_SITEMAP',
        message: 'No sitemap reference found in robots.txt',
        details: 'Adding a Sitemap directive helps search engines discover all pages.',
      });

      recommendations.push({
        priority: 'low',
        code: 'SEO_ADD_SITEMAP_TO_ROBOTS',
        message: 'Add a Sitemap directive to robots.txt',
        codeExample: `# Add to robots.txt:
Sitemap: ${normalizedUrl}/sitemap.xml`,
      });
    } else {
      findings.push({
        severity: 'info',
        code: 'SEO_ROBOTS_HAS_SITEMAP',
        message: `Found ${sitemaps.length} sitemap(s) referenced in robots.txt`,
      });
    }

    if (crawlDelay !== null) {
      findings.push({
        severity: crawlDelay > 10 ? 'warning' : 'info',
        code: 'SEO_ROBOTS_CRAWL_DELAY',
        message: `Crawl-delay of ${crawlDelay} seconds specified`,
        details: crawlDelay > 10
          ? 'A high crawl delay may slow down search engine indexing.'
          : undefined,
      });
    }

    return {
      exists: true,
      content,
      sitemaps,
      isAllowed,
      crawlDelay,
      findings,
      recommendations,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    findings.push({
      severity: 'warning',
      code: 'SEO_ROBOTS_ERROR',
      message: 'Failed to analyze robots.txt',
      details: `Error: ${errorMessage}`,
    });

    return {
      exists: false,
      content: '',
      sitemaps: [],
      isAllowed: true,
      crawlDelay: null,
      findings,
      recommendations,
    };
  }
}
