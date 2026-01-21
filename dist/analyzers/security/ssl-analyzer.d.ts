/**
 * SSL/TLS certificate analyzer.
 * Implements SEC-01: SSL certificate validity and expiration checking.
 */
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of SSL certificate analysis.
 */
export interface SSLAnalysisResult {
    /** Whether the certificate is valid */
    valid: boolean;
    /** Days until certificate expiration */
    daysRemaining: number;
    /** Certificate valid from date (ISO string) */
    validFrom: string;
    /** Certificate valid to date (ISO string) */
    validTo: string;
    /** Certificate issuer */
    issuer: string | null;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze SSL certificate for a hostname.
 *
 * @param hostname - The hostname to check (without protocol)
 * @returns SSL analysis result with findings and recommendations
 */
export declare function analyzeSSL(hostname: string): Promise<SSLAnalysisResult>;
//# sourceMappingURL=ssl-analyzer.d.ts.map