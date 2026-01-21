/**
 * Accessibility basics analyzer via Lighthouse extraction.
 * Implements BEST-02: Check accessibility basics (alt text, ARIA labels, color contrast).
 */
import type { Finding, Recommendation } from '../../types/findings.js';
import type { AccessibilityBasicsData } from '../../types/analysis.js';
export interface AccessibilityResult {
    accessibility: AccessibilityBasicsData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Extract accessibility audit data from Lighthouse rawAudits.
 *
 * @param rawAudits - Lighthouse rawAudits object (nullable)
 * @param lighthouseAccessibilityScore - Overall accessibility score from Lighthouse (nullable)
 * @returns Accessibility analysis result
 */
export declare function extractAccessibilityAudit(rawAudits: Record<string, unknown> | null, lighthouseAccessibilityScore?: number | null): AccessibilityResult;
//# sourceMappingURL=accessibility-analyzer.d.ts.map