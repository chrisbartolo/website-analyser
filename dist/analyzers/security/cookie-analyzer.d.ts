/**
 * Cookie security analyzer.
 * Implements SEC-04: Cookie security attributes analysis.
 */
import type { Cookie } from 'puppeteer';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of cookie security analysis.
 */
export interface CookieAnalysisResult {
    /** Total number of cookies */
    total: number;
    /** Number of cookies with Secure flag */
    secure: number;
    /** Number of cookies with HttpOnly flag */
    httpOnly: number;
    /** SameSite attribute distribution */
    sameSite: {
        strict: number;
        lax: number;
        none: number;
    };
    /** Cookies with security issues */
    insecureCookies: {
        name: string;
        issues: string[];
    }[];
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze cookies for security issues.
 *
 * @param cookies - Cookies from Puppeteer page.cookies()
 * @param pageIsHttps - Whether the page is served over HTTPS
 * @returns Cookie security analysis result
 */
export declare function analyzeCookies(cookies: Cookie[], pageIsHttps: boolean): CookieAnalysisResult;
//# sourceMappingURL=cookie-analyzer.d.ts.map