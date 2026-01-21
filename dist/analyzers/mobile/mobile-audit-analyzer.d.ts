/**
 * Mobile audit analyzer.
 * Implements MOB-02: Extract mobile audit data from Lighthouse rawAudits.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Tap target audit data.
 */
export interface TapTargetData {
    /** Whether tap targets are properly sized */
    passed: boolean;
    /** Total tap targets analyzed */
    totalTargets: number;
    /** Tap targets that are too small */
    tooSmallTargets: number;
    /** Display value from Lighthouse */
    displayValue: string | null;
}
/**
 * Font size audit data.
 */
export interface FontSizeData {
    /** Whether font sizes are legible */
    passed: boolean;
    /** Percentage of text with legible font size */
    legibleTextPercentage: number;
    /** Display value from Lighthouse */
    displayValue: string | null;
}
/**
 * Content width audit data.
 */
export interface ContentWidthData {
    /** Whether content fits viewport */
    passed: boolean;
    /** Display value from Lighthouse */
    displayValue: string | null;
}
/**
 * Meta viewport audit from Lighthouse.
 */
export interface MetaViewportAuditData {
    /** Whether meta viewport is properly configured */
    passed: boolean;
    /** Any warnings about the viewport configuration */
    warnings: string[];
}
/**
 * Result of mobile audit extraction.
 */
export interface MobileAuditResult {
    /** Tap target sizing audit */
    tapTargets: TapTargetData;
    /** Font size legibility audit */
    fontSize: FontSizeData;
    /** Content width fitting audit */
    contentWidth: ContentWidthData;
    /** Meta viewport audit from Lighthouse */
    metaViewport: MetaViewportAuditData;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Extract mobile audit data from Lighthouse raw audits.
 *
 * @param rawAudits - Raw audits object from Lighthouse result
 * @returns Mobile audit analysis result
 */
export declare function extractMobileAudit(rawAudits: Record<string, unknown>): MobileAuditResult;
//# sourceMappingURL=mobile-audit-analyzer.d.ts.map