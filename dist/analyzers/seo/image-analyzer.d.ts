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
export declare function analyzeImages($: CheerioAPI): ImageAnalysisResult;
//# sourceMappingURL=image-analyzer.d.ts.map