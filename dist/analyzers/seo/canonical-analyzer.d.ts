/**
 * Canonical URL analyzer for SEO analysis.
 * Validates canonical link tag presence and correctness.
 * SEO-04: Canonical URL analysis
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of canonical URL analysis.
 */
export interface CanonicalAnalysisResult {
    /** The canonical URL found, or null if not present */
    url: string | null;
    /** Whether a canonical tag is present */
    isPresent: boolean;
    /** Whether the canonical URL is valid (absolute URL) */
    isValid: boolean;
    /** Whether the canonical URL matches the current page URL */
    matchesPage: boolean;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze canonical URL in an HTML document.
 * Checks for presence, validity, and match with current page URL.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param pageUrl - The URL of the current page being analyzed
 * @returns Canonical analysis result with findings and recommendations
 */
export declare function analyzeCanonical($: CheerioAPI, pageUrl: string): CanonicalAnalysisResult;
//# sourceMappingURL=canonical-analyzer.d.ts.map