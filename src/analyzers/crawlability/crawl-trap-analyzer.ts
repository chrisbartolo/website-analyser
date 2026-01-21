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
  type:
    | 'calendar'
    | 'pagination'
    | 'session-id'
    | 'sorting'
    | 'filter'
    | 'faceted-navigation';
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
 * Pattern definitions for crawl trap detection.
 */
const TRAP_PATTERNS = [
  {
    type: 'calendar' as const,
    description: 'Calendar/date navigation that can create infinite URL paths',
    regex: /[?&](date|month|year|day|calendar|startDate|endDate)=[^&]+/i,
    pathRegex:
      /\/(20\d{2}|19\d{2})\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])/,
  },
  {
    type: 'pagination' as const,
    description: 'Pagination parameters that can create many similar pages',
    regex: /[?&](page|p|offset|start|limit|skip)=\d+/i,
    pathRegex: /\/page\/\d+/i,
  },
  {
    type: 'session-id' as const,
    description:
      'Session IDs in URLs creating duplicate content for each visitor',
    regex:
      /[?&](sid|session|sessionid|jsessionid|phpsessid|cfid|cftoken|aspsessionid)=[^&]+/i,
    pathRegex: /;jsessionid=[a-f0-9]+/i,
  },
  {
    type: 'sorting' as const,
    description: 'Sort parameters creating duplicate content with different orderings',
    regex: /[?&](sort|order|orderby|sortby|sortorder|asc|desc)=[^&]+/i,
    pathRegex: null,
  },
  {
    type: 'filter' as const,
    description: 'Filter parameters that can create exponential URL combinations',
    regex:
      /[?&](filter|category|tag|color|size|price|brand|type|status)=[^&]+/i,
    pathRegex: null,
  },
  {
    type: 'faceted-navigation' as const,
    description:
      'Faceted navigation creating massive URL combinations from filters',
    // Multiple filter parameters in same URL
    multiParamCheck: true,
    regex:
      /[?&](filter|category|tag|color|size|price|brand|type|attr_|attribute_|f_|facet_)/i,
    pathRegex: null,
  },
];

/**
 * Check if a URL matches a crawl trap pattern.
 */
function matchesTrapPattern(
  url: string,
  pattern: (typeof TRAP_PATTERNS)[number]
): boolean {
  // Check query string pattern
  if (pattern.regex.test(url)) {
    // For faceted navigation, check for multiple filter params
    if (pattern.multiParamCheck) {
      const matches = url.match(pattern.regex);
      // Count occurrences - more than 2 filter params is suspicious
      const matchCount = (url.match(new RegExp(pattern.regex.source, 'gi')) || [])
        .length;
      return matchCount >= 2;
    }
    return true;
  }

  // Check path pattern if defined
  if (pattern.pathRegex && pattern.pathRegex.test(url)) {
    return true;
  }

  return false;
}

/**
 * Analyze internal links for crawl trap patterns.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @returns Crawl trap analysis result
 */
export function analyzeCrawlTraps(
  $: CheerioAPI,
  pageUrl: string
): CrawlTrapResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const patternMatches = new Map<
    string,
    { pattern: (typeof TRAP_PATTERNS)[number]; urls: Set<string> }
  >();

  // Initialize pattern tracking
  for (const pattern of TRAP_PATTERNS) {
    patternMatches.set(pattern.type, { pattern, urls: new Set() });
  }

  let baseHostname: string;
  try {
    baseHostname = new URL(pageUrl).hostname;
  } catch {
    baseHostname = '';
  }

  // Analyze all links on the page
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (!href) return;

    // Skip non-HTTP links
    if (
      href.startsWith('javascript:') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#')
    ) {
      return;
    }

    // Resolve relative URLs
    let fullUrl: string;
    try {
      const resolved = new URL(href, pageUrl);
      // Only check internal links
      if (resolved.hostname !== baseHostname) return;
      fullUrl = resolved.href;
    } catch {
      return;
    }

    // Check against each pattern
    for (const pattern of TRAP_PATTERNS) {
      if (matchesTrapPattern(fullUrl, pattern)) {
        patternMatches.get(pattern.type)!.urls.add(fullUrl);
      }
    }
  });

  // Build results from pattern matches
  const detectedPatterns: CrawlTrapPattern[] = [];
  let totalTrapCount = 0;

  for (const [type, { pattern, urls }] of patternMatches) {
    if (urls.size > 0) {
      const urlArray = Array.from(urls);
      detectedPatterns.push({
        type: type as CrawlTrapPattern['type'],
        description: pattern.description,
        examples: urlArray.slice(0, 5),
        count: urls.size,
      });
      totalTrapCount += urls.size;
    }
  }

  // Generate findings based on detected patterns
  const hasTraps = detectedPatterns.length > 0;

  if (!hasTraps) {
    findings.push({
      severity: 'info',
      code: 'CRAWL_NO_TRAPS_DETECTED',
      message: 'No crawl trap patterns detected',
      details:
        'The analyzed page does not contain obvious crawl trap patterns in its internal links.',
    });
  } else {
    // Report each pattern type
    for (const detected of detectedPatterns) {
      const severity =
        detected.type === 'session-id'
          ? 'error'
          : detected.count > 10
            ? 'warning'
            : 'info';

      findings.push({
        severity,
        code: `CRAWL_TRAP_${detected.type.toUpperCase().replace(/-/g, '_')}`,
        message: `${detected.count} ${detected.type} URLs detected`,
        details: `${detected.description}. Examples: ${detected.examples.slice(0, 3).join(', ')}`,
      });
    }

    // Generate recommendations based on patterns found
    const hasSessionId = detectedPatterns.some((p) => p.type === 'session-id');
    const hasPagination = detectedPatterns.some((p) => p.type === 'pagination');
    const hasFaceted = detectedPatterns.some(
      (p) => p.type === 'faceted-navigation' || p.type === 'filter'
    );
    const hasCalendar = detectedPatterns.some((p) => p.type === 'calendar');
    const hasSorting = detectedPatterns.some((p) => p.type === 'sorting');

    if (hasSessionId) {
      recommendations.push({
        priority: 'high',
        code: 'CRAWL_REMOVE_SESSION_IDS',
        message: 'Remove session IDs from URLs to prevent duplicate content',
        codeExample:
          '# In robots.txt, block session ID parameters:\n' +
          'Disallow: /*?*sessionid=\n' +
          'Disallow: /*;jsessionid=\n\n' +
          '# Use cookies instead of URL-based sessions',
      });
    }

    if (hasPagination) {
      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_HANDLE_PAGINATION',
        message:
          'Use rel="next" and rel="prev" for pagination, consider canonical tags',
        codeExample:
          '<!-- On page 2 of paginated results -->\n' +
          '<link rel="prev" href="?page=1">\n' +
          '<link rel="next" href="?page=3">\n' +
          '<link rel="canonical" href="?page=2">',
      });
    }

    if (hasFaceted) {
      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_HANDLE_FACETS',
        message:
          'Use robots.txt or noindex for faceted navigation to prevent crawl bloat',
        codeExample:
          '# In robots.txt:\n' +
          'Disallow: /*?*filter=\n' +
          'Disallow: /*?*facet=\n\n' +
          '# Or use meta noindex on filter pages:\n' +
          '<meta name="robots" content="noindex, follow">',
      });
    }

    if (hasCalendar) {
      recommendations.push({
        priority: 'medium',
        code: 'CRAWL_HANDLE_CALENDAR',
        message: 'Limit calendar navigation depth or use nofollow/noindex',
        codeExample:
          '<!-- Add nofollow to calendar navigation links -->\n' +
          '<a href="?month=01&year=2024" rel="nofollow">January 2024</a>\n\n' +
          '# Or block in robots.txt:\n' +
          'Disallow: /*?*month=\n' +
          'Disallow: /*?*year=',
      });
    }

    if (hasSorting) {
      recommendations.push({
        priority: 'low',
        code: 'CRAWL_HANDLE_SORTING',
        message: 'Use canonical tags on sorted pages pointing to default sort',
        codeExample:
          '<!-- On sorted page -->\n' +
          '<link rel="canonical" href="/products">\n\n' +
          '<!-- Or use nofollow on sort links -->\n' +
          '<a href="?sort=price" rel="nofollow">Sort by Price</a>',
      });
    }
  }

  return {
    hasTraps,
    trapCount: totalTrapCount,
    patterns: detectedPatterns,
    findings,
    recommendations,
  };
}
