/**
 * Redirect chain analyzer for best practices.
 * Implements BEST-05: Analyze redirect chains.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
import type { RedirectData } from '../../types/analysis.js';
export interface RedirectResult {
    redirects: RedirectData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze redirect chain for the current page.
 *
 * @param requestedUrl - Originally requested URL
 * @param finalUrl - Final URL after redirects
 * @param redirectHistory - Array of intermediate URLs (if available)
 * @returns Redirect analysis result
 */
export declare function analyzeRedirects(requestedUrl: string, finalUrl: string, redirectHistory?: string[]): RedirectResult;
//# sourceMappingURL=redirect-analyzer.d.ts.map