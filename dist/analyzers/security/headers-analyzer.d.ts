/**
 * Security headers analyzer.
 * Implements SEC-03: Security headers analysis (HSTS, CSP, X-Frame-Options, etc.).
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of security headers analysis.
 */
export interface SecurityHeadersResult {
    /** Headers that are present with their values */
    present: Record<string, string>;
    /** Required or recommended headers that are missing */
    missing: string[];
    /** Headers that are present but misconfigured */
    misconfigured: {
        header: string;
        value: string;
        issue: string;
    }[];
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze security headers from HTTP response.
 *
 * @param headers - Response headers (lowercase keys, as returned by Puppeteer)
 * @returns Security headers analysis result
 */
export declare function analyzeSecurityHeaders(headers: Record<string, string>): SecurityHeadersResult;
//# sourceMappingURL=headers-analyzer.d.ts.map