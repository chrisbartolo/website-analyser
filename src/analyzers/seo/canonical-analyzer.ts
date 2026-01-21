/**
 * Canonical URL analyzer for SEO analysis.
 * Validates canonical link tag presence and correctness.
 * SEO-04: Canonical URL analysis
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result of canonical URL analysis.
 */
export interface CanonicalAnalysisResult {
  /** The canonical URL found, or null if not present */
  url: string | null;
  /** Whether a canonical tag is present */
  isPresent: boolean;
  /** Whether the canonical URL is valid (absolute URL) */
  isValid: boolean;
  /** Whether the canonical URL matches the current page URL */
  matchesPage: boolean;
  /** Analysis findings */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Check if a URL is absolute (starts with http:// or https://).
 */
function isAbsoluteUrl(url: string): boolean {
  return url.startsWith('http://') || url.startsWith('https://');
}

/**
 * Normalize a URL for comparison by:
 * - Lowercasing the protocol and hostname
 * - Removing trailing slashes from the path
 * - Removing default ports (80 for http, 443 for https)
 * - Sorting query parameters
 */
function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);

    // Remove default ports
    if (
      (parsed.protocol === 'http:' && parsed.port === '80') ||
      (parsed.protocol === 'https:' && parsed.port === '443')
    ) {
      parsed.port = '';
    }

    // Remove trailing slash from pathname (except for root)
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }

    // Sort search params for consistent comparison
    parsed.searchParams.sort();

    // Return normalized URL (href lowercases protocol and host)
    return parsed.href;
  } catch {
    // If URL parsing fails, return as-is
    return url.toLowerCase();
  }
}

/**
 * Compare two URLs for equivalence after normalization.
 */
function urlsMatch(url1: string, url2: string): boolean {
  return normalizeUrl(url1) === normalizeUrl(url2);
}

/**
 * Analyze canonical URL in an HTML document.
 * Checks for presence, validity, and match with current page URL.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param pageUrl - The URL of the current page being analyzed
 * @returns Canonical analysis result with findings and recommendations
 */
export function analyzeCanonical(
  $: CheerioAPI,
  pageUrl: string
): CanonicalAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Extract canonical URL
  const canonicalHref = $('link[rel="canonical"]').attr('href')?.trim() || null;
  const isPresent = canonicalHref !== null;
  const isValid = canonicalHref !== null && isAbsoluteUrl(canonicalHref);
  const matchesPage =
    canonicalHref !== null && urlsMatch(canonicalHref, pageUrl);

  // Generate findings
  if (!isPresent) {
    findings.push({
      severity: 'warning',
      code: 'SEO_MISSING_CANONICAL',
      message: 'Page is missing a canonical URL tag',
      details:
        'A canonical URL helps search engines understand which version of a page is the preferred one, preventing duplicate content issues.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_ADD_CANONICAL',
      message: 'Add a canonical link tag to specify the preferred URL',
      codeExample: `<link rel="canonical" href="${pageUrl}">`,
    });
  } else if (!isValid) {
    findings.push({
      severity: 'error',
      code: 'SEO_CANONICAL_NOT_ABSOLUTE',
      message: 'Canonical URL is not an absolute URL',
      details: `Found: "${canonicalHref}". Canonical URLs must be absolute (starting with http:// or https://).`,
    });
    recommendations.push({
      priority: 'high',
      code: 'SEO_FIX_CANONICAL_URL',
      message: 'Use an absolute URL for the canonical tag',
      codeExample: `<!-- Current (incorrect) -->
<link rel="canonical" href="${canonicalHref}">

<!-- Corrected -->
<link rel="canonical" href="${pageUrl}">`,
    });
  } else if (!matchesPage) {
    // Valid canonical but doesn't match - this might be intentional
    findings.push({
      severity: 'info',
      code: 'SEO_CANONICAL_MISMATCH',
      message: 'Canonical URL differs from current page URL',
      details: `Canonical: "${canonicalHref}" vs Page: "${pageUrl}". This may be intentional if this page is a duplicate or variation of another page.`,
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_VERIFY_CANONICAL',
      message:
        'Verify the canonical URL is correct and intentionally different',
      codeExample: `<!-- If this page should be the canonical version -->
<link rel="canonical" href="${pageUrl}">

<!-- If another page is the canonical version, keep as is -->
<link rel="canonical" href="${canonicalHref}">`,
    });
  }

  // Check for multiple canonical tags
  const canonicalTags = $('link[rel="canonical"]');
  if (canonicalTags.length > 1) {
    const urls: string[] = [];
    canonicalTags.each((_i, el) => {
      const href = $(el).attr('href');
      if (href) urls.push(href);
    });

    findings.push({
      severity: 'error',
      code: 'SEO_MULTIPLE_CANONICALS',
      message: `Page has ${canonicalTags.length} canonical tags`,
      details: `Found: ${urls.map((u) => `"${u}"`).join(', ')}. Only one canonical tag should be present.`,
    });
    recommendations.push({
      priority: 'high',
      code: 'SEO_SINGLE_CANONICAL',
      message: 'Remove duplicate canonical tags, keeping only one',
      codeExample: `<!-- Keep only one canonical tag -->
<link rel="canonical" href="${pageUrl}">`,
    });
  }

  return {
    url: canonicalHref,
    isPresent,
    isValid,
    matchesPage,
    findings,
    recommendations,
  };
}
