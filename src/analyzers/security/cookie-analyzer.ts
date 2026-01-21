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
  sameSite: { strict: number; lax: number; none: number };
  /** Cookies with security issues */
  insecureCookies: { name: string; issues: string[] }[];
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
export function analyzeCookies(
  cookies: Cookie[],
  pageIsHttps: boolean
): CookieAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  let secureCount = 0;
  let httpOnlyCount = 0;
  const sameSiteCount = { strict: 0, lax: 0, none: 0 };
  const insecureCookies: { name: string; issues: string[] }[] = [];

  // Track issues for bulk recommendations
  const missingSecure: string[] = [];
  const missingHttpOnly: string[] = [];
  const sameSiteNone: string[] = [];

  for (const cookie of cookies) {
    const issues: string[] = [];

    // Check Secure flag
    if (cookie.secure) {
      secureCount++;
    } else if (pageIsHttps) {
      issues.push('Missing Secure flag');
      missingSecure.push(cookie.name);
    }

    // Check HttpOnly flag
    if (cookie.httpOnly) {
      httpOnlyCount++;
    } else {
      issues.push('Missing HttpOnly flag');
      missingHttpOnly.push(cookie.name);
    }

    // Check SameSite attribute
    const sameSite = cookie.sameSite?.toLowerCase() || 'none';
    if (sameSite === 'strict') {
      sameSiteCount.strict++;
    } else if (sameSite === 'lax') {
      sameSiteCount.lax++;
    } else {
      sameSiteCount.none++;
      issues.push('SameSite=None or not set');
      sameSiteNone.push(cookie.name);
    }

    if (issues.length > 0) {
      insecureCookies.push({ name: cookie.name, issues });
    }
  }

  // Generate findings
  if (missingSecure.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'SEC_COOKIE_MISSING_SECURE',
      message: `${missingSecure.length} cookie(s) missing Secure flag`,
      details: `Cookies without Secure flag can be transmitted over HTTP. Affected: ${missingSecure.join(', ')}`,
    });

    recommendations.push({
      priority: 'high',
      code: 'SEC_COOKIE_ADD_SECURE',
      message: 'Add Secure flag to cookies on HTTPS sites',
      codeExample: `// Set-Cookie header:
Set-Cookie: ${missingSecure[0]}=value; Secure; Path=/

// In Node.js/Express:
res.cookie('${missingSecure[0]}', 'value', {
  secure: true,
  httpOnly: true,
  sameSite: 'Strict'
});`,
    });
  }

  if (missingHttpOnly.length > 0) {
    findings.push({
      severity: 'info',
      code: 'SEC_COOKIE_MISSING_HTTPONLY',
      message: `${missingHttpOnly.length} cookie(s) missing HttpOnly flag`,
      details: `Cookies without HttpOnly can be accessed by JavaScript (XSS risk). This may be intentional for client-side access. Affected: ${missingHttpOnly.join(', ')}`,
    });

    recommendations.push({
      priority: 'medium',
      code: 'SEC_COOKIE_ADD_HTTPONLY',
      message:
        'Consider adding HttpOnly flag to session/authentication cookies',
      codeExample: `// Set-Cookie header:
Set-Cookie: session=value; HttpOnly; Secure; Path=/

// In Node.js/Express:
res.cookie('session', 'value', {
  httpOnly: true,
  secure: true,
  sameSite: 'Strict'
});`,
    });
  }

  if (sameSiteNone.length > 0) {
    findings.push({
      severity: 'info',
      code: 'SEC_COOKIE_SAMESITE_NONE',
      message: `${sameSiteNone.length} cookie(s) with SameSite=None or not set`,
      details: `Cookies without SameSite or with SameSite=None can be sent in cross-site requests. Affected: ${sameSiteNone.join(', ')}`,
    });

    recommendations.push({
      priority: 'medium',
      code: 'SEC_COOKIE_SET_SAMESITE',
      message: 'Set SameSite attribute on cookies (Strict or Lax recommended)',
      codeExample: `// Set-Cookie header:
Set-Cookie: ${sameSiteNone[0]}=value; SameSite=Strict; Secure; Path=/

// Or for cookies that need cross-site access:
Set-Cookie: ${sameSiteNone[0]}=value; SameSite=Lax; Secure; Path=/`,
    });
  }

  // Summary finding if all cookies are secure
  if (cookies.length > 0 && insecureCookies.length === 0) {
    findings.push({
      severity: 'info',
      code: 'SEC_COOKIES_SECURE',
      message: 'All cookies have proper security attributes',
      details: `All ${cookies.length} cookie(s) have appropriate Secure, HttpOnly, and SameSite attributes.`,
    });
  }

  return {
    total: cookies.length,
    secure: secureCount,
    httpOnly: httpOnlyCount,
    sameSite: sameSiteCount,
    insecureCookies,
    findings,
    recommendations,
  };
}
