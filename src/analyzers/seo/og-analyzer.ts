/**
 * Open Graph and Twitter Card analyzer for SEO analysis.
 * Extracts and validates social sharing metadata.
 * SEO-02: Open Graph and Twitter Card analysis
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { OpenGraphData, TwitterCardData } from '../../types/analysis.js';

/**
 * Result of Open Graph and Twitter Card analysis.
 */
export interface OpenGraphResult {
  og: OpenGraphData;
  twitter: TwitterCardData;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Extract Open Graph meta tag content.
 */
function getOgContent($: CheerioAPI, property: string): string | null {
  return $(`meta[property="og:${property}"]`).attr('content')?.trim() || null;
}

/**
 * Extract Twitter Card meta tag content.
 */
function getTwitterContent($: CheerioAPI, name: string): string | null {
  return (
    $(`meta[name="twitter:${name}"]`).attr('content')?.trim() ||
    $(`meta[property="twitter:${name}"]`).attr('content')?.trim() ||
    null
  );
}

/**
 * Analyze Open Graph and Twitter Card tags in an HTML document.
 * Extracts social sharing metadata and generates findings and recommendations.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Open Graph analysis result with findings and recommendations
 */
export function analyzeOpenGraph($: CheerioAPI): OpenGraphResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Extract Open Graph data
  const og: OpenGraphData = {
    title: getOgContent($, 'title'),
    description: getOgContent($, 'description'),
    image: getOgContent($, 'image'),
    url: getOgContent($, 'url'),
    type: getOgContent($, 'type'),
    siteName: getOgContent($, 'site_name'),
  };

  // Extract Twitter Card data
  const twitter: TwitterCardData = {
    card: getTwitterContent($, 'card'),
    title: getTwitterContent($, 'title'),
    description: getTwitterContent($, 'description'),
    image: getTwitterContent($, 'image'),
    site: getTwitterContent($, 'site'),
  };

  // Generate findings for Open Graph
  if (og.title === null) {
    findings.push({
      severity: 'warning',
      code: 'SEO_MISSING_OG_TITLE',
      message: 'Missing Open Graph title tag',
      details:
        'The og:title tag defines the title shown when the page is shared on social media.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_ADD_OG_TITLE',
      message: 'Add an Open Graph title tag for better social sharing',
      codeExample:
        '<meta property="og:title" content="Your Page Title">',
    });
  }

  if (og.description === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_OG_DESCRIPTION',
      message: 'Missing Open Graph description tag',
      details:
        'The og:description tag provides a summary when shared on social media.',
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_ADD_OG_DESCRIPTION',
      message: 'Add an Open Graph description tag',
      codeExample:
        '<meta property="og:description" content="A compelling description for social sharing.">',
    });
  }

  if (og.image === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_OG_IMAGE',
      message: 'Missing Open Graph image tag',
      details:
        'The og:image tag specifies the image shown when shared on social media. Posts with images get significantly more engagement.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_ADD_OG_IMAGE',
      message: 'Add an Open Graph image tag for visual social sharing',
      codeExample:
        '<meta property="og:image" content="https://example.com/image.jpg">',
    });
  }

  if (og.url === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_OG_URL',
      message: 'Missing Open Graph URL tag',
      details:
        'The og:url tag defines the canonical URL for social sharing.',
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_ADD_OG_URL',
      message: 'Add an Open Graph URL tag',
      codeExample:
        '<meta property="og:url" content="https://example.com/page">',
    });
  }

  if (og.type === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_OG_TYPE',
      message: 'Missing Open Graph type tag',
      details:
        'The og:type tag defines the type of content (e.g., website, article).',
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_ADD_OG_TYPE',
      message: 'Add an Open Graph type tag',
      codeExample: '<meta property="og:type" content="website">',
    });
  }

  // Generate findings for Twitter Card
  if (twitter.card === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_TWITTER_CARD',
      message: 'Missing Twitter Card type tag',
      details:
        'The twitter:card tag defines how the content appears when shared on Twitter/X.',
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_ADD_TWITTER_CARD',
      message: 'Add a Twitter Card tag for better Twitter/X sharing',
      codeExample: '<meta name="twitter:card" content="summary_large_image">',
    });
  }

  if (twitter.title === null && og.title === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_TWITTER_TITLE',
      message: 'Missing Twitter Card title tag',
      details:
        'The twitter:title tag defines the title for Twitter/X shares. Falls back to og:title if not set.',
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_ADD_TWITTER_TITLE',
      message: 'Add a Twitter Card title tag or ensure og:title is set',
      codeExample: '<meta name="twitter:title" content="Your Page Title">',
    });
  }

  if (twitter.image === null && og.image === null) {
    findings.push({
      severity: 'info',
      code: 'SEO_MISSING_TWITTER_IMAGE',
      message: 'Missing Twitter Card image tag',
      details:
        'The twitter:image tag specifies the image for Twitter/X shares. Falls back to og:image if not set.',
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_ADD_TWITTER_IMAGE',
      message: 'Add a Twitter Card image tag or ensure og:image is set',
      codeExample:
        '<meta name="twitter:image" content="https://example.com/image.jpg">',
    });
  }

  return {
    og,
    twitter,
    findings,
    recommendations,
  };
}
