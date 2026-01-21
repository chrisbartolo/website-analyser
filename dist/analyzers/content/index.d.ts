/**
 * Content Architecture analyzers barrel export.
 * Re-exports all content analysis functions and provides orchestrator.
 *
 * Content analyzers:
 * - CONT-01: Contrast (color contrast from Lighthouse)
 * - CONT-02: Readability (Flesch-Kincaid scoring)
 * - CONT-03: Heading Hierarchy (logical H1-H6 flow)
 * - CONT-04: Content Density (text-to-HTML ratio, structure)
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
export { extractContrastAudit, type ContrastAnalysisResult, } from './contrast-analyzer.js';
export { analyzeReadability, type ReadabilityAnalysisResult, } from './readability-analyzer.js';
export { analyzeHeadingHierarchy, type HeadingHierarchyResult, } from './heading-hierarchy-analyzer.js';
export { analyzeContentDensity, type ContentDensityResult, } from './density-analyzer.js';
/**
 * Complete content analysis result combining all 4 analyzers.
 */
export interface ContentAnalysisResult {
    /** CONT-01: Color contrast analysis (from Lighthouse) */
    contrast: {
        passed: boolean;
        score: number | null;
        failingElementsCount: number;
    };
    /** CONT-02: Reading level analysis */
    readability: {
        fleschReadingEase: number;
        fleschKincaidGrade: number;
        textStandard: string;
        wordCount: number;
        sentenceCount: number;
        difficulty: 'easy' | 'standard' | 'difficult' | 'very-difficult';
    };
    /** CONT-03: Heading hierarchy analysis */
    headingHierarchy: {
        hasLogicalFlow: boolean;
        h1Count: number;
        skippedLevelCount: number;
        emptyHeadingCount: number;
        totalHeadings: number;
    };
    /** CONT-04: Content density analysis */
    contentDensity: {
        textToHtmlRatio: number;
        wordCount: number;
        paragraphCount: number;
        avgWordsPerParagraph: number;
        contentType: 'sparse' | 'balanced' | 'dense' | 'code-heavy';
    };
    /** Aggregated findings from all analyzers */
    findings: Finding[];
    /** Aggregated recommendations from all analyzers */
    recommendations: Recommendation[];
}
/**
 * Run complete content architecture analysis.
 *
 * Runs all 4 content analyzers and aggregates results:
 * - CONT-01: Contrast (requires Lighthouse rawAudits)
 * - CONT-02: Readability (requires Cheerio for text extraction)
 * - CONT-03: Heading hierarchy (requires Cheerio)
 * - CONT-04: Content density (requires Cheerio + raw HTML)
 *
 * Note: For CONT-02 readability analysis, you should pass a cloned Cheerio
 * instance since it modifies the DOM to extract main content.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param html - Raw HTML string (for density calculation)
 * @param rawAudits - Lighthouse rawAudits object (for contrast analysis, nullable)
 * @returns Complete content analysis result
 */
export declare function runContentAnalysis($: CheerioAPI, html: string, rawAudits: Record<string, unknown> | null): ContentAnalysisResult;
//# sourceMappingURL=index.d.ts.map