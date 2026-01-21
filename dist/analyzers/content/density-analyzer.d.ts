/**
 * Content density analyzer for content architecture.
 * Calculates text-to-HTML ratio, word count, paragraph metrics.
 * CONT-04: Content organization/density
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of content density analysis.
 */
export interface ContentDensityResult {
    /** Ratio of visible text to total HTML size (0-100) */
    textToHtmlRatio: number;
    /** Total HTML size in bytes */
    htmlSize: number;
    /** Visible text size in bytes */
    textSize: number;
    /** Total word count of visible content */
    wordCount: number;
    /** Number of paragraphs */
    paragraphCount: number;
    /** Average words per paragraph */
    avgWordsPerParagraph: number;
    /** Number of list items */
    listItemCount: number;
    /** Number of images */
    imageCount: number;
    /** Content classification */
    contentType: 'sparse' | 'balanced' | 'dense' | 'code-heavy';
    /** Findings based on density analysis */
    findings: Finding[];
    /** Recommendations for improving content density */
    recommendations: Recommendation[];
}
/**
 * Analyzes content density and organization of a page.
 * Calculates text-to-HTML ratio, word count, and paragraph metrics.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param html - Raw HTML string for size calculation
 * @returns Content density analysis result
 */
export declare function analyzeContentDensity($: CheerioAPI, html: string): ContentDensityResult;
//# sourceMappingURL=density-analyzer.d.ts.map