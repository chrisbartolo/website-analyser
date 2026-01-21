# Phase 2: Core Analysis - Research

**Researched:** 2026-01-21
**Domain:** SEO, Performance, and Security Analysis
**Confidence:** HIGH

## Summary

Phase 2 implements the core analysis features for SEO, Performance, and Security audits. The research reveals a well-established ecosystem with mature libraries for each domain.

For **SEO analysis**, Cheerio is the industry standard for HTML parsing with jQuery-like syntax, suitable for extracting meta tags, heading structure, and structured data. For **Performance analysis**, Google's Lighthouse library provides comprehensive Core Web Vitals (LCP, INP, CLS) and load metrics, with direct Puppeteer integration. For **Security analysis**, the existing Puppeteer infrastructure can capture response headers, and Node.js TLS APIs can validate SSL certificates.

The existing Phase 1 infrastructure (Puppeteer with incognito contexts, networkidle2) provides an excellent foundation. Lighthouse can share the browser session via port, avoiding duplicate browser launches.

**Primary recommendation:** Use Cheerio 1.x for HTML parsing, Lighthouse 13.x for performance metrics (sharing Puppeteer's browser port), robots-parser for robots.txt, sitemapper for sitemap.xml, and native Node.js TLS for SSL validation.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| cheerio | ^1.1.2 | HTML parsing with jQuery syntax | Industry standard, 18k+ npm dependents, TypeScript support, ESM native |
| lighthouse | ^13.0.1 | Core Web Vitals & performance audits | Official Google tool, Puppeteer integration, comprehensive metrics |
| robots-parser | ^3.0.1 | Parse robots.txt files | Standards-compliant, supports wildcards, getSitemaps() method |
| sitemapper | ^3.2.0 | Parse sitemap.xml files | Handles sitemap indexes, image/video sitemaps, timeout support |
| ssl-checker | ^2.0.14 | SSL certificate validation | Returns daysRemaining, valid, validFrom, validTo |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| jsonld | ^8.3.2 | JSON-LD parsing/validation | For Schema.org structured data validation |
| psi | ^6.0.0 | PageSpeed Insights API | Optional enrichment when API key provided |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| cheerio | jsdom | jsdom is heavier, slower; cheerio is faster for static parsing |
| robots-parser | robots-txt-parser | robots-parser has better spec compliance |
| ssl-checker | Native TLS | ssl-checker simplifies common use case |

**Installation:**
```bash
npm install cheerio lighthouse robots-parser sitemapper ssl-checker jsonld
# Optional for PageSpeed Insights API:
npm install psi
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── analyzers/           # Analysis modules
│   ├── seo/
│   │   ├── meta-analyzer.ts       # SEO-01: Meta tags
│   │   ├── og-analyzer.ts         # SEO-02: Open Graph/Twitter Cards
│   │   ├── heading-analyzer.ts    # SEO-03: H1-H6 hierarchy
│   │   ├── canonical-analyzer.ts  # SEO-04: Canonical URL
│   │   ├── robots-analyzer.ts     # SEO-05: robots.txt
│   │   ├── sitemap-analyzer.ts    # SEO-06: sitemap.xml
│   │   ├── image-analyzer.ts      # SEO-07: Image alt text
│   │   └── structured-data-analyzer.ts # SEO-08: JSON-LD
│   ├── performance/
│   │   ├── lighthouse-runner.ts   # PERF-01/02: Core Web Vitals & metrics
│   │   ├── image-optimizer.ts     # PERF-03: Image optimization analysis
│   │   ├── blocking-resources.ts  # PERF-04: Render-blocking detection
│   │   └── pagespeed-insights.ts  # PERF-05: Optional PSI enrichment
│   └── security/
│       ├── ssl-analyzer.ts        # SEC-01: HTTPS/SSL validation
│       ├── mixed-content.ts       # SEC-02: Mixed content detection
│       ├── security-headers.ts    # SEC-03: Header analysis
│       └── cookie-analyzer.ts     # SEC-04: Cookie security
├── types/
│   ├── seo.ts           # SEO analysis result types
│   ├── performance.ts   # Performance result types
│   └── security.ts      # Security result types
└── utils/
    └── cheerio-loader.ts # Shared HTML parsing utility
```

### Pattern 1: Analyzer Module Pattern
**What:** Each analyzer is a pure function that takes parsed input and returns typed results
**When to use:** All analysis modules
**Example:**
```typescript
// Source: Architecture pattern for analysis modules
import { CheerioAPI } from 'cheerio';

export interface MetaAnalysisResult {
  title: { value: string | null; length: number; isOptimal: boolean };
  description: { value: string | null; length: number; isOptimal: boolean };
  keywords: string | null;
  robots: string | null;
  findings: Finding[];
  recommendations: Recommendation[];
}

export function analyzeMetaTags($: CheerioAPI): MetaAnalysisResult {
  const title = $('title').text().trim() || null;
  const description = $('meta[name="description"]').attr('content') || null;
  const keywords = $('meta[name="keywords"]').attr('content') || null;
  const robots = $('meta[name="robots"]').attr('content') || null;

  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Optimal title: 50-60 characters
  if (!title) {
    findings.push({ type: 'error', message: 'Missing title tag' });
    recommendations.push({ priority: 'high', message: 'Add a title tag' });
  } else if (title.length < 30) {
    findings.push({ type: 'warning', message: 'Title too short' });
  } else if (title.length > 60) {
    findings.push({ type: 'warning', message: 'Title may be truncated in search results' });
  }

  return {
    title: { value: title, length: title?.length ?? 0, isOptimal: title ? title.length >= 30 && title.length <= 60 : false },
    description: { value: description, length: description?.length ?? 0, isOptimal: description ? description.length >= 120 && description.length <= 160 : false },
    keywords,
    robots,
    findings,
    recommendations,
  };
}
```

### Pattern 2: Lighthouse Browser Integration
**What:** Share Puppeteer's browser with Lighthouse via WebSocket port
**When to use:** Performance analysis to avoid launching duplicate browsers
**Example:**
```typescript
// Source: https://github.com/GoogleChrome/lighthouse/blob/main/docs/recipes/auth/README.md
import lighthouse from 'lighthouse';
import type { Browser } from 'puppeteer';

export async function runLighthouse(browser: Browser, url: string) {
  // Get the port from the browser's WebSocket endpoint
  const wsEndpoint = browser.wsEndpoint();
  const port = parseInt(new URL(wsEndpoint).port, 10);

  const result = await lighthouse(url, {
    port,
    output: 'json',
    logLevel: 'error',
    onlyCategories: ['performance', 'seo'],
  });

  return result?.lhr;
}
```

### Pattern 3: Response Header Capture
**What:** Capture HTTP response headers during page load for security analysis
**When to use:** Security header analysis (SEC-03)
**Example:**
```typescript
// Source: Puppeteer documentation
import type { Page } from 'puppeteer';

export interface ResponseHeaders {
  [key: string]: string;
}

export async function captureResponseHeaders(page: Page, url: string): Promise<ResponseHeaders> {
  return new Promise((resolve) => {
    const headerHandler = (response: any) => {
      if (response.url() === url) {
        resolve(response.headers());
        page.off('response', headerHandler);
      }
    };
    page.on('response', headerHandler);
  });
}
```

### Anti-Patterns to Avoid
- **Don't parse HTML with regex:** Use Cheerio for reliable parsing
- **Don't launch separate browser for Lighthouse:** Share via port
- **Don't block on external fetches:** Use Promise.allSettled for robots.txt/sitemap.xml
- **Don't hardcode thresholds:** Make them configurable for different use cases

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| HTML parsing | Custom regex patterns | Cheerio | Edge cases in malformed HTML, attribute handling |
| Core Web Vitals | Manual timing APIs | Lighthouse | Complex measurement methodology, calibration |
| robots.txt parsing | Line-by-line parser | robots-parser | Wildcard matching, crawl-delay, sitemaps discovery |
| sitemap.xml parsing | XML parser + custom logic | sitemapper | Handles sitemap indexes, various formats |
| SSL cert checking | Raw TLS socket code | ssl-checker | Handles SNI, date parsing, validation |
| JSON-LD validation | JSON.parse + manual checks | jsonld library | Context expansion, graph normalization |

**Key insight:** Web standards have many edge cases. Libraries have years of battle-testing that custom code lacks.

## Common Pitfalls

### Pitfall 1: Cheerio Cannot Execute JavaScript
**What goes wrong:** Trying to analyze dynamically-rendered content with Cheerio
**Why it happens:** Cheerio parses static HTML, doesn't execute JS
**How to avoid:** Use Puppeteer's `page.content()` AFTER waiting for networkidle2 (already done in Phase 1). The HTML passed to Cheerio is the fully-rendered DOM.
**Warning signs:** Missing meta tags, empty content, React/Vue mount points only

### Pitfall 2: Lighthouse Opens New Tab
**What goes wrong:** Lighthouse creates its own page, ignoring session state
**Why it happens:** Default behavior is to create fresh context
**How to avoid:** Pass `disableStorageReset: true` if session matters, or accept that Lighthouse runs clean (usually desired for performance)
**Warning signs:** Auth required pages show login prompts in Lighthouse report

### Pitfall 3: FID vs INP Confusion
**What goes wrong:** Code references FID which was deprecated in March 2024
**Why it happens:** Old documentation, training data
**How to avoid:** INP (Interaction to Next Paint) replaced FID as Core Web Vital. Lighthouse uses TBT (Total Blocking Time) as lab proxy for INP since INP requires real user interaction.
**Warning signs:** Looking for FID in Lighthouse results (it's not there)

### Pitfall 4: Mixed Content Detection After Load
**What goes wrong:** Only checking initial HTML, missing dynamically-loaded insecure resources
**Why it happens:** Checking HTML source instead of actual network requests
**How to avoid:** Use Puppeteer's `page.on('request')` to monitor all network requests during page load
**Warning signs:** Missing script/image mixed content loaded via JavaScript

### Pitfall 5: Security Header Case Sensitivity
**What goes wrong:** Headers not found due to case mismatch
**Why it happens:** HTTP headers are case-insensitive, but code may use exact match
**How to avoid:** Puppeteer's `response.headers()` returns lowercase keys. Always use lowercase when accessing.
**Warning signs:** `headers['Strict-Transport-Security']` returns undefined, but header exists

### Pitfall 6: robots.txt/sitemap.xml Fetch Failures
**What goes wrong:** Entire analysis fails because robots.txt doesn't exist
**Why it happens:** Using Promise.all, one failure rejects all
**How to avoid:** Use Promise.allSettled and handle missing files gracefully as findings, not errors
**Warning signs:** Sites without robots.txt cause crashes

## Code Examples

Verified patterns from official sources:

### Cheerio Meta Tag Extraction
```typescript
// Source: https://cheerio.js.org/ + https://dev.to/rmx/getting-website-meta-tags-with-node-js-1li5
import * as cheerio from 'cheerio';

export function extractMetaTags(html: string) {
  const $ = cheerio.load(html);

  return {
    // Basic meta
    title: $('title').text().trim() || null,
    description: $('meta[name="description"]').attr('content') || null,
    keywords: $('meta[name="keywords"]').attr('content') || null,
    robots: $('meta[name="robots"]').attr('content') || null,
    canonical: $('link[rel="canonical"]').attr('href') || null,

    // Open Graph
    og: {
      title: $('meta[property="og:title"]').attr('content') || null,
      description: $('meta[property="og:description"]').attr('content') || null,
      image: $('meta[property="og:image"]').attr('content') || null,
      url: $('meta[property="og:url"]').attr('content') || null,
      type: $('meta[property="og:type"]').attr('content') || null,
      siteName: $('meta[property="og:site_name"]').attr('content') || null,
    },

    // Twitter Card
    twitter: {
      card: $('meta[name="twitter:card"]').attr('content') || null,
      title: $('meta[name="twitter:title"]').attr('content') || null,
      description: $('meta[name="twitter:description"]').attr('content') || null,
      image: $('meta[name="twitter:image"]').attr('content') || null,
      site: $('meta[name="twitter:site"]').attr('content') || null,
    },
  };
}
```

### Heading Structure Analysis
```typescript
// Source: Cheerio documentation
import { CheerioAPI } from 'cheerio';

export interface HeadingAnalysis {
  h1Count: number;
  h1Text: string[];
  hierarchy: { level: number; text: string }[];
  hasProperHierarchy: boolean;
  findings: Finding[];
}

export function analyzeHeadings($: CheerioAPI): HeadingAnalysis {
  const headings: { level: number; text: string }[] = [];

  $('h1, h2, h3, h4, h5, h6').each((_, el) => {
    const tagName = $(el).prop('tagName')?.toLowerCase() || '';
    const level = parseInt(tagName.replace('h', ''), 10);
    headings.push({ level, text: $(el).text().trim() });
  });

  const h1Elements = headings.filter(h => h.level === 1);
  const findings: Finding[] = [];

  // Check single H1 rule
  if (h1Elements.length === 0) {
    findings.push({ type: 'error', message: 'No H1 heading found' });
  } else if (h1Elements.length > 1) {
    findings.push({ type: 'warning', message: `Multiple H1 headings found (${h1Elements.length})` });
  }

  // Check hierarchy (no skipping levels)
  let prevLevel = 0;
  for (const heading of headings) {
    if (heading.level > prevLevel + 1 && prevLevel !== 0) {
      findings.push({
        type: 'warning',
        message: `Heading hierarchy skipped from H${prevLevel} to H${heading.level}`,
      });
    }
    prevLevel = heading.level;
  }

  return {
    h1Count: h1Elements.length,
    h1Text: h1Elements.map(h => h.text),
    hierarchy: headings,
    hasProperHierarchy: findings.length === 0,
    findings,
  };
}
```

### Lighthouse Performance Runner
```typescript
// Source: https://github.com/GoogleChrome/lighthouse/blob/main/docs/readme.md
import lighthouse, { Flags, Config } from 'lighthouse';
import type { Browser } from 'puppeteer';

export interface PerformanceMetrics {
  scores: {
    performance: number;
    seo: number;
    accessibility: number;
    bestPractices: number;
  };
  coreWebVitals: {
    lcp: number;  // Largest Contentful Paint (ms)
    cls: number;  // Cumulative Layout Shift
    tbt: number;  // Total Blocking Time (proxy for INP)
  };
  loadMetrics: {
    fcp: number;  // First Contentful Paint
    ttfb: number; // Time to First Byte
    speedIndex: number;
    tti: number;  // Time to Interactive
  };
}

export async function runLighthouseAudit(
  browser: Browser,
  url: string
): Promise<PerformanceMetrics | null> {
  const wsEndpoint = browser.wsEndpoint();
  const port = parseInt(new URL(wsEndpoint).port, 10);

  const flags: Flags = {
    port,
    output: 'json',
    logLevel: 'error',
    onlyCategories: ['performance', 'seo', 'accessibility', 'best-practices'],
  };

  const result = await lighthouse(url, flags);
  if (!result?.lhr) return null;

  const { lhr } = result;
  const { categories, audits } = lhr;

  return {
    scores: {
      performance: Math.round((categories.performance?.score ?? 0) * 100),
      seo: Math.round((categories.seo?.score ?? 0) * 100),
      accessibility: Math.round((categories.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round((categories['best-practices']?.score ?? 0) * 100),
    },
    coreWebVitals: {
      lcp: audits['largest-contentful-paint']?.numericValue ?? 0,
      cls: audits['cumulative-layout-shift']?.numericValue ?? 0,
      tbt: audits['total-blocking-time']?.numericValue ?? 0,
    },
    loadMetrics: {
      fcp: audits['first-contentful-paint']?.numericValue ?? 0,
      ttfb: audits['server-response-time']?.numericValue ?? 0,
      speedIndex: audits['speed-index']?.numericValue ?? 0,
      tti: audits['interactive']?.numericValue ?? 0,
    },
  };
}
```

### Security Headers Analysis
```typescript
// Source: OWASP Secure Headers Project
export interface SecurityHeadersAnalysis {
  present: Record<string, string>;
  missing: string[];
  findings: Finding[];
}

const SECURITY_HEADERS = {
  'strict-transport-security': {
    name: 'HSTS',
    required: true,
    validate: (value: string) => value.includes('max-age='),
  },
  'content-security-policy': {
    name: 'CSP',
    required: false,
    validate: () => true,
  },
  'x-frame-options': {
    name: 'X-Frame-Options',
    required: true,
    validate: (value: string) => ['deny', 'sameorigin'].includes(value.toLowerCase()),
  },
  'x-content-type-options': {
    name: 'X-Content-Type-Options',
    required: true,
    validate: (value: string) => value.toLowerCase() === 'nosniff',
  },
  'referrer-policy': {
    name: 'Referrer-Policy',
    required: false,
    validate: () => true,
  },
  'permissions-policy': {
    name: 'Permissions-Policy',
    required: false,
    validate: () => true,
  },
};

export function analyzeSecurityHeaders(
  headers: Record<string, string>
): SecurityHeadersAnalysis {
  const present: Record<string, string> = {};
  const missing: string[] = [];
  const findings: Finding[] = [];

  for (const [header, config] of Object.entries(SECURITY_HEADERS)) {
    const value = headers[header]; // headers are lowercase from Puppeteer

    if (value) {
      present[header] = value;
      if (!config.validate(value)) {
        findings.push({
          type: 'warning',
          message: `${config.name} header has invalid value: ${value}`,
        });
      }
    } else if (config.required) {
      missing.push(header);
      findings.push({
        type: 'error',
        message: `Missing required security header: ${config.name}`,
      });
    }
  }

  return { present, missing, findings };
}
```

### SSL Certificate Check
```typescript
// Source: https://github.com/dyaa/ssl-checker
import sslChecker from 'ssl-checker';

export interface SSLAnalysis {
  valid: boolean;
  daysRemaining: number;
  validFrom: string;
  validTo: string;
  issuer?: string;
  findings: Finding[];
}

export async function analyzeSSL(hostname: string): Promise<SSLAnalysis> {
  const findings: Finding[] = [];

  try {
    const result = await sslChecker(hostname, {
      method: 'GET',
      port: 443,
    });

    if (!result.valid) {
      findings.push({ type: 'error', message: 'SSL certificate is invalid' });
    }

    if (result.daysRemaining < 30) {
      findings.push({
        type: 'warning',
        message: `SSL certificate expires in ${result.daysRemaining} days`,
      });
    }

    return {
      valid: result.valid,
      daysRemaining: result.daysRemaining,
      validFrom: result.validFrom,
      validTo: result.validTo,
      findings,
    };
  } catch (error) {
    findings.push({
      type: 'error',
      message: `SSL check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    });

    return {
      valid: false,
      daysRemaining: 0,
      validFrom: '',
      validTo: '',
      findings,
    };
  }
}
```

### JSON-LD Structured Data Extraction
```typescript
// Source: Cheerio documentation
import { CheerioAPI } from 'cheerio';

export interface StructuredDataAnalysis {
  jsonLdBlocks: object[];
  types: string[];
  valid: boolean;
  findings: Finding[];
}

export function extractStructuredData($: CheerioAPI): StructuredDataAnalysis {
  const jsonLdBlocks: object[] = [];
  const types: string[] = [];
  const findings: Finding[] = [];

  $('script[type="application/ld+json"]').each((_, el) => {
    const content = $(el).html();
    if (content) {
      try {
        const parsed = JSON.parse(content);
        jsonLdBlocks.push(parsed);

        // Extract @type
        if (parsed['@type']) {
          types.push(parsed['@type']);
        } else if (Array.isArray(parsed['@graph'])) {
          for (const item of parsed['@graph']) {
            if (item['@type']) types.push(item['@type']);
          }
        }
      } catch (e) {
        findings.push({
          type: 'error',
          message: 'Invalid JSON-LD: failed to parse',
        });
      }
    }
  });

  if (jsonLdBlocks.length === 0) {
    findings.push({
      type: 'info',
      message: 'No JSON-LD structured data found',
    });
  }

  return {
    jsonLdBlocks,
    types,
    valid: findings.filter(f => f.type === 'error').length === 0,
    findings,
  };
}
```

### robots.txt Analysis
```typescript
// Source: https://github.com/samclarke/robots-parser
import robotsParser from 'robots-parser';

export interface RobotsAnalysis {
  exists: boolean;
  content: string | null;
  sitemaps: string[];
  isAllowed: boolean;
  crawlDelay: number | undefined;
  findings: Finding[];
}

export async function analyzeRobotsTxt(
  baseUrl: string
): Promise<RobotsAnalysis> {
  const robotsUrl = new URL('/robots.txt', baseUrl).href;
  const findings: Finding[] = [];

  try {
    const response = await fetch(robotsUrl);

    if (!response.ok) {
      findings.push({
        type: 'warning',
        message: `robots.txt not found (HTTP ${response.status})`,
      });
      return {
        exists: false,
        content: null,
        sitemaps: [],
        isAllowed: true,
        crawlDelay: undefined,
        findings,
      };
    }

    const content = await response.text();
    const robots = robotsParser(robotsUrl, content);

    const sitemaps = robots.getSitemaps();
    const isAllowed = robots.isAllowed(baseUrl, '*') ?? true;
    const crawlDelay = robots.getCrawlDelay('*');

    if (sitemaps.length === 0) {
      findings.push({
        type: 'info',
        message: 'No sitemap referenced in robots.txt',
      });
    }

    return {
      exists: true,
      content,
      sitemaps,
      isAllowed,
      crawlDelay,
      findings,
    };
  } catch (error) {
    findings.push({
      type: 'error',
      message: `Failed to fetch robots.txt: ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
    return {
      exists: false,
      content: null,
      sitemaps: [],
      isAllowed: true,
      crawlDelay: undefined,
      findings,
    };
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| FID (First Input Delay) | INP (Interaction to Next Paint) | March 2024 | INP measures all interactions, not just first |
| Cheerio CommonJS | Cheerio ESM native | v1.0 (2023) | Import as `import * as cheerio from 'cheerio'` |
| @types/cheerio | Built-in TypeScript | v1.0 (2023) | No separate types package needed |
| X-Frame-Options | CSP frame-ancestors | Ongoing | CSP is preferred but X-Frame-Options still needed for old browsers |
| Lighthouse DevTools Protocol | Puppeteer Page integration | Recent | Can pass Page directly with `disableStorageReset` |

**Deprecated/outdated:**
- FID metric: Replaced by INP in March 2024
- @types/cheerio: Built into cheerio 1.x
- Deep cheerio imports (cheerio/lib/*): Use cheerio/slim instead

## Open Questions

Things that couldn't be fully resolved:

1. **Lighthouse Version 13 TypeScript Types**
   - What we know: lighthouse@13.0.1 is current, supports ESM
   - What's unclear: Exact TypeScript signatures for Page integration changed
   - Recommendation: Use `@types/lighthouse` or check npm package types

2. **INP in Lab vs Field**
   - What we know: INP requires real user interaction, can't be measured in lab
   - What's unclear: Best way to communicate this limitation in reports
   - Recommendation: Use TBT as proxy, note "Lab (TBT)" vs "Field (INP)" distinction

3. **PageSpeed Insights Rate Limits**
   - What we know: API key recommended for production use, free tier exists
   - What's unclear: Exact rate limits without API key
   - Recommendation: Make API key optional, implement graceful degradation

## Sources

### Primary (HIGH confidence)
- [Cheerio Official Site](https://cheerio.js.org/) - Version 1.1.2, ESM support, TypeScript built-in
- [Lighthouse GitHub](https://github.com/GoogleChrome/lighthouse) - Version 13.x, Puppeteer integration
- [OWASP Secure Headers](https://owasp.org/www-project-secure-headers/) - Security header standards
- [web.dev INP](https://web.dev/articles/inp) - INP replacing FID as Core Web Vital

### Secondary (MEDIUM confidence)
- [robots-parser GitHub](https://github.com/samclarke/robots-parser) - Spec-compliant parser
- [sitemapper GitHub](https://github.com/seantomburke/sitemapper) - Sitemap parsing
- [ssl-checker GitHub](https://github.com/dyaa/ssl-checker) - SSL validation

### Tertiary (LOW confidence)
- Various blog posts and tutorials for code patterns - verified against official docs

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries are well-established with npm downloads
- Architecture: HIGH - Patterns match documented best practices
- Pitfalls: HIGH - Verified against official documentation and changelogs

**Research date:** 2026-01-21
**Valid until:** 2026-02-21 (30 days - stable ecosystem)
