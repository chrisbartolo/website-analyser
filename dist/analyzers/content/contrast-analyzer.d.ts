/**
 * Color contrast analyzer for accessibility analysis.
 * Extracts color-contrast audit data from Lighthouse results.
 * CONT-01: Readability contrast
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Color contrast issue found by Lighthouse.
 */
export interface ContrastIssue {
    /** CSS selector for the element */
    selector: string;
    /** HTML snippet of the element */
    snippet: string;
    /** Contrast ratio found */
    contrastRatio: number;
    /** Required contrast ratio */
    requiredRatio: number;
    /** Foreground color */
    foreground: string;
    /** Background color */
    background: string;
    /** Font size in pixels */
    fontSize: string;
    /** Font weight */
    fontWeight: string;
}
/**
 * Result of color contrast analysis.
 */
export interface ContrastAnalysisResult {
    /** Whether the audit passed */
    passed: boolean;
    /** Lighthouse score (0-1) */
    score: number | null;
    /** Number of elements that fail contrast requirements */
    failingElementsCount: number;
    /** Details of contrast issues */
    issues: ContrastIssue[];
    /** Findings based on contrast analysis */
    findings: Finding[];
    /** Recommendations for improving contrast */
    recommendations: Recommendation[];
}
/**
 * Extracts color contrast audit data from Lighthouse rawAudits.
 * Analyzes the 'color-contrast' audit results and generates findings.
 *
 * @param rawAudits - Raw Lighthouse audits object from LighthouseResult
 * @returns Contrast analysis result with issues, findings, and recommendations
 */
export declare function extractContrastAudit(rawAudits: Record<string, unknown>): ContrastAnalysisResult;
//# sourceMappingURL=contrast-analyzer.d.ts.map