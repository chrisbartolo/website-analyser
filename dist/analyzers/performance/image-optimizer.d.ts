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
 * Analyzes image optimization using Lighthouse audit data.
 *
 * @param lighthouseAudits - Raw audits from Lighthouse result
 * @returns Image optimization analysis result
 */
export declare function analyzeImageOptimization(lighthouseAudits: Record<string, unknown>): ImageOptimizationResult;
//# sourceMappingURL=image-optimizer.d.ts.map