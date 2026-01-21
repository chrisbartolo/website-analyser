/**
 * SEO-07: Image alt text analyzer.
 * Analyzes images for accessibility and SEO optimization through alt text coverage.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result of image alt text analysis.
 */
export interface ImageAnalysisResult {
  /** Total number of images found */
  total: number;
  /** Number of images with alt attribute */
  withAlt: number;
  /** Number of images without alt attribute */
  withoutAlt: number;
  /** Percentage of images with alt text (0-100) */
  altCoverage: number;
  /** Source URLs of images missing alt text (max 10) */
  missingAlt: string[];
  /** Issues discovered during analysis */
  findings: Finding[];
  /** Suggested improvements */
  recommendations: Recommendation[];
}

/**
 * Analyze images for alt text coverage.
 * @param $ - Cheerio instance with loaded HTML
 * @returns Image analysis result with findings and recommendations
 */
export function analyzeImages($: CheerioAPI): ImageAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const missingAlt: string[] = [];

  // Find all img tags
  const images = $('img');
  const total = images.length;
  let withAlt = 0;
  let withoutAlt = 0;

  images.each((_, element) => {
    const img = $(element);
    const alt = img.attr('alt');
    const src = img.attr('src') || img.attr('data-src') || '[no src]';

    // Check if alt attribute exists (empty string counts as present for decorative images)
    if (alt !== undefined) {
      withAlt++;
    } else {
      withoutAlt++;
      // Collect up to 10 images missing alt for the report
      if (missingAlt.length < 10) {
        missingAlt.push(src);
      }
    }
  });

  // Calculate coverage percentage
  const altCoverage = total > 0 ? Math.round((withAlt / total) * 100) : 100;

  // Generate findings based on coverage
  if (total === 0) {
    findings.push({
      severity: 'info',
      code: 'SEO_NO_IMAGES',
      message: 'No images found on the page',
    });
  } else if (altCoverage < 50) {
    findings.push({
      severity: 'error',
      code: 'SEO_ALT_COVERAGE_CRITICAL',
      message: `Critical: Only ${altCoverage}% of images have alt text (${withAlt}/${total})`,
      details: `Images without alt text are inaccessible to screen readers and lose SEO value. Found ${withoutAlt} images missing alt attributes.`,
    });
  } else if (altCoverage < 90) {
    findings.push({
      severity: 'warning',
      code: 'SEO_ALT_COVERAGE_LOW',
      message: `${altCoverage}% of images have alt text (${withAlt}/${total})`,
      details: `${withoutAlt} images are missing alt attributes. Aim for 100% coverage for best accessibility and SEO.`,
    });
  } else if (altCoverage < 100) {
    findings.push({
      severity: 'info',
      code: 'SEO_ALT_COVERAGE_GOOD',
      message: `${altCoverage}% of images have alt text (${withAlt}/${total})`,
      details: `${withoutAlt} images are missing alt attributes.`,
    });
  } else {
    findings.push({
      severity: 'info',
      code: 'SEO_ALT_COVERAGE_PERFECT',
      message: 'All images have alt text',
    });
  }

  // Generate recommendations if coverage is not perfect
  if (withoutAlt > 0) {
    recommendations.push({
      priority: altCoverage < 50 ? 'high' : altCoverage < 90 ? 'medium' : 'low',
      code: 'SEO_ADD_ALT_TEXT',
      message: `Add descriptive alt text to ${withoutAlt} images`,
      codeExample: `<img src="product.jpg" alt="Red wireless headphones with cushioned ear cups">

For decorative images, use empty alt:
<img src="decoration.svg" alt="">`,
    });
  }

  return {
    total,
    withAlt,
    withoutAlt,
    altCoverage,
    missingAlt,
    findings,
    recommendations,
  };
}
