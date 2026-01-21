---
phase: 02-core-analysis
plan: 05
subsystem: security
tags: [ssl, headers, mixed-content, cookies, security]
dependency-graph:
  requires: ["02-01"]
  provides: ["SEC-01", "SEC-02", "SEC-03", "SEC-04"]
  affects: ["02-06", "03-*"]
tech-stack:
  added: []
  patterns: ["ESM/CJS interop for ssl-checker", "puppeteer Cookie type import"]
key-files:
  created:
    - src/analyzers/security/ssl-analyzer.ts
    - src/analyzers/security/headers-analyzer.ts
    - src/analyzers/security/mixed-content-analyzer.ts
    - src/analyzers/security/cookie-analyzer.ts
    - src/analyzers/security/index.ts
  modified: []
decisions: []
metrics:
  duration: 4 min
  completed: 2026-01-21
---

# Phase 02 Plan 05: Security Analyzers Summary

**One-liner:** SSL certificate validation, security headers (HSTS/CSP/X-Frame-Options), mixed content detection, and cookie security analysis with findings and recommendations.

## What Was Built

### SSL Analyzer (SEC-01)

**File:** `src/analyzers/security/ssl-analyzer.ts`

- Uses ssl-checker library to validate SSL certificates
- Checks certificate validity and expiration dates
- Generates findings based on days remaining:
  - Error: < 7 days (critical)
  - Warning: < 30 days (soon)
  - Info: < 60 days (upcoming)
- Provides renewal recommendations with certbot examples
- Handles ssl-checker ESM/CJS interop gracefully

**Exports:** `analyzeSSL(hostname)`, `SSLAnalysisResult`

### Security Headers Analyzer (SEC-03)

**File:** `src/analyzers/security/headers-analyzer.ts`

- Checks 6 security headers:
  - Required: Strict-Transport-Security, X-Frame-Options, X-Content-Type-Options
  - Recommended: Content-Security-Policy, Referrer-Policy, Permissions-Policy
- Validates header values (e.g., HSTS max-age, X-Frame-Options DENY/SAMEORIGIN)
- Tracks present, missing, and misconfigured headers
- Generates Nginx and Apache configuration examples

**Exports:** `analyzeSecurityHeaders(headers)`, `SecurityHeadersResult`

### Mixed Content Analyzer (SEC-02)

**File:** `src/analyzers/security/mixed-content-analyzer.ts`

- Detects HTTP resources loaded on HTTPS pages
- Distinguishes active vs passive content:
  - Active (scripts, stylesheets): Error severity
  - Passive (images, fonts, media): Warning severity
- Groups recommendations by resource type
- Provides URL fix examples

**Exports:** `analyzeMixedContent(pageUrl, requestUrls)`, `MixedContentResult`

### Cookie Security Analyzer (SEC-04)

**File:** `src/analyzers/security/cookie-analyzer.ts`

- Analyzes Puppeteer Cookie objects for security attributes
- Checks Secure, HttpOnly, and SameSite flags
- Tracks SameSite distribution (Strict/Lax/None)
- Lists insecure cookies with specific issues
- Provides Set-Cookie header and Express.js examples

**Exports:** `analyzeCookies(cookies, pageIsHttps)`, `CookieAnalysisResult`

### Module Index

**File:** `src/analyzers/security/index.ts`

- Barrel export for all security analyzers
- Re-exports all functions and types

## Technical Decisions

1. **ssl-checker ESM/CJS interop:** Used namespace import with runtime default extraction to handle module interop quirks
2. **Header normalization:** Convert header keys to lowercase since Puppeteer returns lowercase headers
3. **Mixed content severity:** Active content (can execute code) as Error, passive content as Warning
4. **Cookie HttpOnly finding:** Info severity since missing HttpOnly may be intentional for client-side JS access

## Commits

| Hash | Description |
|------|-------------|
| 320c12b | feat(02-05): implement SSL and security headers analyzers |
| 8df7d75 | feat(02-05): implement mixed content and cookie analyzers |
| 6782e2f | feat(02-05): create security module index with all exports |

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- TypeScript compilation passes for all security module files
- All exports verified: 4 analyzer functions, 4 result types
- Module index correctly re-exports all security analyzers

## Integration Notes

Security analyzers expect:
- `analyzeSSL(hostname)` - hostname without protocol (e.g., "example.com")
- `analyzeSecurityHeaders(headers)` - Record<string, string> from response headers
- `analyzeMixedContent(pageUrl, requestUrls)` - Page URL and array of request objects
- `analyzeCookies(cookies, pageIsHttps)` - Puppeteer Cookie array and HTTPS boolean

All analyzers return `findings[]` and `recommendations[]` arrays following the shared types.

## Next Phase Readiness

Security analyzers are ready for integration in 02-06 (analyzer orchestration).
