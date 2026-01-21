/**
 * SSL/TLS certificate analyzer.
 * Implements SEC-01: SSL certificate validity and expiration checking.
 */

import * as sslCheckerModule from 'ssl-checker';
import type { Finding, Recommendation } from '../../types/findings.js';

// Handle ssl-checker CJS/ESM interop - may be default export or module itself
const sslChecker = (
  'default' in sslCheckerModule
    ? (sslCheckerModule as { default: typeof sslCheckerModule.default }).default
    : sslCheckerModule
) as unknown as (host: string, options?: { method?: string; port?: number }) => Promise<{
  valid: boolean;
  validFrom: string;
  validTo: string;
  daysRemaining: number;
}>;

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
export async function analyzeSSL(hostname: string): Promise<SSLAnalysisResult> {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  try {
    const result = await sslChecker(hostname, { method: 'GET', port: 443 });

    // Check certificate validity
    if (!result.valid) {
      findings.push({
        severity: 'error',
        code: 'SEC_SSL_INVALID',
        message: 'SSL certificate is invalid',
        details: 'The SSL certificate failed validation checks. This will cause browser security warnings.',
      });
      recommendations.push({
        priority: 'high',
        code: 'SEC_SSL_FIX_INVALID',
        message: 'Renew or replace the SSL certificate immediately',
        codeExample: `# Check certificate details:
openssl s_client -connect ${hostname}:443 -servername ${hostname} 2>/dev/null | openssl x509 -noout -text`,
      });
    }

    // Check expiration
    const daysRemaining = result.daysRemaining;

    if (daysRemaining < 7) {
      findings.push({
        severity: 'error',
        code: 'SEC_SSL_EXPIRING_CRITICAL',
        message: `SSL certificate expires in ${daysRemaining} days`,
        details: 'Certificate expiration is imminent. Renew immediately to prevent service disruption.',
      });
      recommendations.push({
        priority: 'high',
        code: 'SEC_SSL_RENEW_URGENT',
        message: 'Renew SSL certificate immediately',
        codeExample: `# Using certbot for Let's Encrypt:
certbot renew --dry-run
certbot renew`,
      });
    } else if (daysRemaining < 30) {
      findings.push({
        severity: 'warning',
        code: 'SEC_SSL_EXPIRING_SOON',
        message: `SSL certificate expires in ${daysRemaining} days`,
        details: 'Certificate will expire soon. Plan renewal to avoid service disruption.',
      });
      recommendations.push({
        priority: 'medium',
        code: 'SEC_SSL_RENEW_SOON',
        message: 'Schedule SSL certificate renewal',
        codeExample: `# Set up auto-renewal with certbot:
certbot renew --deploy-hook "systemctl reload nginx"`,
      });
    } else if (daysRemaining < 60) {
      findings.push({
        severity: 'info',
        code: 'SEC_SSL_EXPIRING_INFO',
        message: `SSL certificate expires in ${daysRemaining} days`,
        details: 'Certificate is valid but will need renewal in the coming months.',
      });
    }

    return {
      valid: result.valid,
      daysRemaining: result.daysRemaining,
      validFrom: result.validFrom,
      validTo: result.validTo,
      issuer: null, // ssl-checker doesn't provide issuer info
      findings,
      recommendations,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    findings.push({
      severity: 'error',
      code: 'SEC_SSL_CHECK_FAILED',
      message: 'Failed to check SSL certificate',
      details: `Error: ${errorMessage}`,
    });

    recommendations.push({
      priority: 'high',
      code: 'SEC_SSL_VERIFY_SETUP',
      message: 'Verify SSL certificate is properly configured',
      codeExample: `# Test SSL configuration:
curl -vI https://${hostname} 2>&1 | grep -E "(SSL|certificate)"`,
    });

    return {
      valid: false,
      daysRemaining: 0,
      validFrom: '',
      validTo: '',
      issuer: null,
      findings,
      recommendations,
    };
  }
}
