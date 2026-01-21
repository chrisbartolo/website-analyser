/**
 * Heading hierarchy analyzer for content architecture.
 * Validates logical H1-H6 flow, detects skipped levels and empty headings.
 * CONT-03: Heading hierarchy validation
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Individual heading entry.
 */
export interface HeadingEntry {
    level: number;
    text: string;
    tagName: string;
}
/**
 * Information about a skipped heading level.
 */
export interface SkippedLevel {
    /** The heading level we came from */
    from: number;
    /** The heading level we jumped to */
    to: number;
    /** Human-readable description */
    description: string;
}
/**
 * Result of heading hierarchy analysis.
 */
export interface HeadingHierarchyResult {
    /** Whether the heading hierarchy follows logical flow */
    hasLogicalFlow: boolean;
    /** Total number of headings on the page */
    totalHeadings: number;
    /** H1 count */
    h1Count: number;
    /** Skipped level details */
    skippedLevels: SkippedLevel[];
    /** Number of empty headings */
    emptyHeadingCount: number;
    /** All heading entries in document order */
    headings: HeadingEntry[];
    /** Findings based on hierarchy analysis */
    findings: Finding[];
    /** Recommendations for improving hierarchy */
    recommendations: Recommendation[];
}
/**
 * Analyzes heading hierarchy in an HTML document.
 * Checks for logical H1-H6 flow, skipped levels, and empty headings.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Heading hierarchy analysis result
 */
export declare function analyzeHeadingHierarchy($: CheerioAPI): HeadingHierarchyResult;
//# sourceMappingURL=heading-hierarchy-analyzer.d.ts.map