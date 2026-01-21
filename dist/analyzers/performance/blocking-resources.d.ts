/**
 * Render-blocking resources analyzer using Lighthouse audit data.
 * Implements PERF-04: Render-blocking resources detection.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * A resource that blocks page rendering.
 */
export interface BlockingResource {
    /** URL of the blocking resource */
    url: string;
    /** Size of the resource in bytes */
    size: number;
    /** Transfer size over network in bytes */
    transferSize: number;
}
/**
 * Result of render-blocking resources analysis.
 */
export interface BlockingResourcesResult {
    /** Blocking CSS resources */
    css: BlockingResource[];
    /** Blocking JavaScript resources */
    js: BlockingResource[];
    /** Total time blocked by render-blocking resources in milliseconds */
    totalBlockingTime: number;
    /** Findings based on blocking resources analysis */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyzes render-blocking resources using Lighthouse audit data.
 *
 * @param lighthouseAudits - Raw audits from Lighthouse result
 * @returns Render-blocking resources analysis result
 */
export declare function analyzeBlockingResources(lighthouseAudits: Record<string, unknown>): BlockingResourcesResult;
//# sourceMappingURL=blocking-resources.d.ts.map