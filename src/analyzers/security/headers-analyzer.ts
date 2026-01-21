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
  misconfigured: { header: string; value: string; issue: string }[];
  /** Analysis findings */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/** Configuration for a security header check */
interface HeaderCheck {
  /** Header name (lowercase) */
  name: string;
  /** Display name for messages */
  displayName: string;
  /** Whether this header is required (error) or recommended (warning) */
  required: boolean;
  /** Validation function - returns issue string or null if valid */
  validate?: (value: string) => string | null;
  /** Code example for the recommendation */
  codeExample: string;
}

/** Security headers to check */
const HEADER_CHECKS: HeaderCheck[] = [
  {
    name: 'strict-transport-security',
    displayName: 'Strict-Transport-Security (HSTS)',
    required: true,
    validate: (value: string) => {
      if (!value.toLowerCase().includes('max-age')) {
        return 'Missing max-age directive';
      }
      const maxAgeMatch = value.match(/max-age=(\d+)/i);
      if (maxAgeMatch && parseInt(maxAgeMatch[1], 10) < 31536000) {
        return 'max-age should be at least 31536000 (1 year)';
      }
      return null;
    },
    codeExample: `# Nginx:
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

# Apache:
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"`,
  },
  {
    name: 'x-frame-options',
    displayName: 'X-Frame-Options',
    required: true,
    validate: (value: string) => {
      const upperValue = value.toUpperCase();
      if (upperValue !== 'DENY' && upperValue !== 'SAMEORIGIN') {
        return `Value should be DENY or SAMEORIGIN, got: ${value}`;
      }
      return null;
    },
    codeExample: `# Nginx:
add_header X-Frame-Options "DENY" always;

# Apache:
Header always set X-Frame-Options "DENY"`,
  },
  {
    name: 'x-content-type-options',
    displayName: 'X-Content-Type-Options',
    required: true,
    validate: (value: string) => {
      if (value.toLowerCase() !== 'nosniff') {
        return `Value should be nosniff, got: ${value}`;
      }
      return null;
    },
    codeExample: `# Nginx:
add_header X-Content-Type-Options "nosniff" always;

# Apache:
Header always set X-Content-Type-Options "nosniff"`,
  },
  {
    name: 'content-security-policy',
    displayName: 'Content-Security-Policy (CSP)',
    required: false,
    codeExample: `# Nginx (basic policy):
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self';" always;

# Apache:
Header always set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';"`,
  },
  {
    name: 'referrer-policy',
    displayName: 'Referrer-Policy',
    required: false,
    codeExample: `# Nginx:
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

# Apache:
Header always set Referrer-Policy "strict-origin-when-cross-origin"`,
  },
  {
    name: 'permissions-policy',
    displayName: 'Permissions-Policy',
    required: false,
    codeExample: `# Nginx:
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

# Apache:
Header always set Permissions-Policy "geolocation=(), microphone=(), camera=()"`,
  },
];

/**
 * Analyze security headers from HTTP response.
 *
 * @param headers - Response headers (lowercase keys, as returned by Puppeteer)
 * @returns Security headers analysis result
 */
export function analyzeSecurityHeaders(
  headers: Record<string, string>
): SecurityHeadersResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const present: Record<string, string> = {};
  const missing: string[] = [];
  const misconfigured: { header: string; value: string; issue: string }[] = [];

  // Normalize headers to lowercase keys
  const normalizedHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    normalizedHeaders[key.toLowerCase()] = value;
  }

  for (const check of HEADER_CHECKS) {
    const value = normalizedHeaders[check.name];

    if (!value) {
      // Header is missing
      missing.push(check.displayName);

      const severity = check.required ? 'error' : 'warning';
      const code = check.required
        ? `SEC_HEADER_MISSING_REQUIRED_${check.name.toUpperCase().replace(/-/g, '_')}`
        : `SEC_HEADER_MISSING_RECOMMENDED_${check.name.toUpperCase().replace(/-/g, '_')}`;

      findings.push({
        severity,
        code,
        message: `Missing ${check.required ? 'required' : 'recommended'} security header: ${check.displayName}`,
        details: check.required
          ? 'This header is essential for protecting against common web vulnerabilities.'
          : 'This header provides additional security benefits and is recommended.',
      });

      recommendations.push({
        priority: check.required ? 'high' : 'medium',
        code: `SEC_HEADER_ADD_${check.name.toUpperCase().replace(/-/g, '_')}`,
        message: `Add ${check.displayName} header`,
        codeExample: check.codeExample,
      });
    } else {
      // Header is present
      present[check.displayName] = value;

      // Validate if validation function exists
      if (check.validate) {
        const issue = check.validate(value);
        if (issue) {
          misconfigured.push({
            header: check.displayName,
            value,
            issue,
          });

          findings.push({
            severity: 'warning',
            code: `SEC_HEADER_MISCONFIGURED_${check.name.toUpperCase().replace(/-/g, '_')}`,
            message: `Misconfigured security header: ${check.displayName}`,
            details: issue,
          });

          recommendations.push({
            priority: 'medium',
            code: `SEC_HEADER_FIX_${check.name.toUpperCase().replace(/-/g, '_')}`,
            message: `Fix ${check.displayName} header configuration`,
            codeExample: check.codeExample,
          });
        }
      }
    }
  }

  return {
    present,
    missing,
    misconfigured,
    findings,
    recommendations,
  };
}
