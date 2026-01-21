/**
 * Heading structure analyzer for SEO analysis.
 * Validates H1-H6 hierarchy and heading best practices.
 * SEO-03: Heading structure analysis
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Individual heading entry in the hierarchy.
 */
export interface HeadingEntry {
    level: number;
    text: string;
}
/**
 * Result of heading structure analysis.
 */
export interface HeadingAnalysisResult {
    /** Number of H1 headings on the page */
    h1Count: number;
    /** Text content of all H1 headings */
    h1Text: string[];
    /** All headings in document order (e.g., ["H1: Title", "H2: Section"]) */
    hierarchy: string[];
    /** Whether the heading hierarchy follows proper nesting (no skipped levels) */
    hasProperHierarchy: boolean;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze heading structure in an HTML document.
 * Checks for single H1, proper hierarchy, and generates findings.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Heading analysis result with findings and recommendations
 */
export declare function analyzeHeadings($: CheerioAPI): HeadingAnalysisResult;
//# sourceMappingURL=heading-analyzer.d.ts.map