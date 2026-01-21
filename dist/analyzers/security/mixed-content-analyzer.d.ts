/**
 * Mixed content analyzer.
 * Implements SEC-02: Mixed content detection from network requests.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of mixed content analysis.
 */
export interface MixedContentResult {
    /** Whether the page is served over HTTPS */
    pageIsHttps: boolean;
    /** Whether mixed content was found */
    mixedContentFound: boolean;
    /** Resources loaded over HTTP on an HTTPS page */
    resources: {
        url: string;
        type: string;
    }[];
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze page for mixed content issues.
 *
 * @param pageUrl - The URL of the page being analyzed
 * @param requestUrls - Array of resource requests made by the page
 * @returns Mixed content analysis result
 */
export declare function analyzeMixedContent(pageUrl: string, requestUrls: {
    url: string;
    type: string;
}[]): MixedContentResult;
//# sourceMappingURL=mixed-content-analyzer.d.ts.map