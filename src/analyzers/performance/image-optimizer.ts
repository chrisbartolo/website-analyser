/**
 * Image optimization analyzer using Lighthouse audit data.
 * Implements PERF-03: Image optimization analysis.
 */

import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Image resource with optimization details.
 */
export interface ImageResource {
  /** URL of the image */
  url: string;
  /** Size of the image in bytes */
  size: number;
  /** Image format (jpg, png, gif, webp, avif, etc.) */
  format: string;
  /** Display width in pixels (if available) */
  width?: number;
  /** Display height in pixels (if available) */
  height?: number;
  /** Whether the image is oversized for its display dimensions */
  isOversized: boolean;
  /** Specific recommendation for this image */
  recommendation?: string;
}

/**
 * Result of image optimization analysis.
 */
export interface ImageOptimizationResult {
  /** List of analyzed images */
  images: ImageResource[];
  /** Total size of all images in bytes */
  totalSize: number;
  /** Count of oversized images */
  oversizedCount: number;
  /** Count of images using modern formats (webp, avif) */
  modernFormatCount: number;
  /** Count of images using legacy formats (jpg, png, gif) */
  legacyFormatCount: number;
  /** Findings based on image analysis */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Modern image formats.
 */
const MODERN_FORMATS = new Set(['webp', 'avif']);

/**
 * Legacy image formats that should be converted.
 */
const LEGACY_FORMATS = new Set(['jpg', 'jpeg', 'png', 'gif', 'bmp']);

/**
 * Extracts image format from URL.
 */
function getImageFormat(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const ext = pathname.split('.').pop()?.toLowerCase() || '';
    return ext;
  } catch {
    // Fallback for malformed URLs
    const ext = url.split('.').pop()?.split('?')[0]?.toLowerCase() || '';
    return ext;
  }
}

/**
 * Analyzes image optimization using Lighthouse audit data.
 *
 * @param lighthouseAudits - Raw audits from Lighthouse result
 * @returns Image optimization analysis result
 */
export function analyzeImageOptimization(
  lighthouseAudits: Record<string, unknown>
): ImageOptimizationResult {
  const images: ImageResource[] = [];
  const processedUrls = new Set<string>();

  // Extract unoptimized images from uses-optimized-images audit
  const optimizedAudit = lighthouseAudits['uses-optimized-images'] as {
    details?: { items?: Array<{ url: string; totalBytes?: number; wastedBytes?: number }> };
  } | undefined;

  if (optimizedAudit?.details?.items) {
    for (const item of optimizedAudit.details.items) {
      if (!processedUrls.has(item.url)) {
        processedUrls.add(item.url);
        images.push({
          url: item.url,
          size: item.totalBytes || 0,
          format: getImageFormat(item.url),
          isOversized: false,
          recommendation: 'Compress this image to reduce file size',
        });
      }
    }
  }

  // Extract oversized images from uses-responsive-images audit
  const responsiveAudit = lighthouseAudits['uses-responsive-images'] as {
    details?: { items?: Array<{ url: string; totalBytes?: number; wastedBytes?: number }> };
  } | undefined;

  if (responsiveAudit?.details?.items) {
    for (const item of responsiveAudit.details.items) {
      const existingIdx = images.findIndex(img => img.url === item.url);
      if (existingIdx >= 0) {
        images[existingIdx].isOversized = true;
        images[existingIdx].recommendation = 'Resize this image to match display dimensions';
      } else if (!processedUrls.has(item.url)) {
        processedUrls.add(item.url);
        images.push({
          url: item.url,
          size: item.totalBytes || 0,
          format: getImageFormat(item.url),
          isOversized: true,
          recommendation: 'Resize this image to match display dimensions',
        });
      }
    }
  }

  // Extract images needing modern formats from modern-image-formats audit
  const modernFormatsAudit = lighthouseAudits['modern-image-formats'] as {
    details?: { items?: Array<{ url: string; totalBytes?: number; wastedBytes?: number }> };
  } | undefined;

  if (modernFormatsAudit?.details?.items) {
    for (const item of modernFormatsAudit.details.items) {
      const existingIdx = images.findIndex(img => img.url === item.url);
      if (existingIdx >= 0) {
        if (!images[existingIdx].recommendation?.includes('WebP')) {
          images[existingIdx].recommendation = 'Convert to WebP or AVIF format';
        }
      } else if (!processedUrls.has(item.url)) {
        processedUrls.add(item.url);
        images.push({
          url: item.url,
          size: item.totalBytes || 0,
          format: getImageFormat(item.url),
          isOversized: false,
          recommendation: 'Convert to WebP or AVIF format',
        });
      }
    }
  }

  // Calculate totals
  const totalSize = images.reduce((sum, img) => sum + img.size, 0);
  const oversizedCount = images.filter(img => img.isOversized).length;
  const modernFormatCount = images.filter(img => MODERN_FORMATS.has(img.format)).length;
  const legacyFormatCount = images.filter(img => LEGACY_FORMATS.has(img.format)).length;

  // Generate findings
  const findings: Finding[] = [];

  if (oversizedCount > 0) {
    findings.push({
      severity: 'warning',
      code: 'PERF_OVERSIZED_IMAGES',
      message: `Found ${oversizedCount} oversized image${oversizedCount > 1 ? 's' : ''} that could be resized`,
      details: 'Images are larger than their display size, wasting bandwidth.',
    });
  }

  const unoptimizedCount = optimizedAudit?.details?.items?.length || 0;
  if (unoptimizedCount > 0) {
    findings.push({
      severity: 'warning',
      code: 'PERF_UNOPTIMIZED_IMAGES',
      message: `Found ${unoptimizedCount} image${unoptimizedCount > 1 ? 's' : ''} that could be better compressed`,
      details: 'These images could have smaller file sizes without quality loss.',
    });
  }

  if (legacyFormatCount > 0 && modernFormatCount === 0) {
    findings.push({
      severity: 'info',
      code: 'PERF_NO_MODERN_FORMATS',
      message: 'No images using modern formats (WebP, AVIF)',
      details: 'Modern image formats provide better compression with equivalent quality.',
    });
  }

  // Generate recommendations
  const recommendations: Recommendation[] = [];

  if (legacyFormatCount > 0) {
    recommendations.push({
      priority: 'medium',
      code: 'PERF_USE_MODERN_FORMATS',
      message: 'Use WebP or AVIF format for images',
      codeExample: `<!-- Use picture element for fallback support -->
<picture>
  <source srcset="image.avif" type="image/avif">
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="Description">
</picture>`,
    });
  }

  if (oversizedCount > 0) {
    recommendations.push({
      priority: 'medium',
      code: 'PERF_RESPONSIVE_IMAGES',
      message: 'Resize images to match display dimensions',
      codeExample: `<!-- Use srcset for responsive images -->
<img srcset="image-400w.webp 400w,
             image-800w.webp 800w,
             image-1200w.webp 1200w"
     sizes="(max-width: 600px) 400px,
            (max-width: 1200px) 800px,
            1200px"
     src="image-800w.webp"
     alt="Description">`,
    });
  }

  return {
    images,
    totalSize,
    oversizedCount,
    modernFormatCount,
    legacyFormatCount,
    findings,
    recommendations,
  };
}
