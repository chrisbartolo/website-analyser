# Stack Research: Website Analysis CLI Tool

**Domain:** Website analysis / SEO audit tool
**Researched:** 2026-01-21
**Overall Confidence:** HIGH

## Executive Summary

For a Node.js website analysis CLI tool that assesses UX, SEO, performance, and security, the recommended stack prioritizes:

1. **Puppeteer** for browser automation (lighter than Playwright, sufficient for single-page analysis)
2. **Cheerio** for HTML parsing (fast, lightweight, jQuery-like API)
3. **Commander** for CLI framework (simple, battle-tested, right-sized)
4. **TypeScript** for type safety and better maintainability
5. **Handlebars** for HTML report generation (precompiled templates, partials support)

This stack balances performance, maintainability, and ecosystem maturity while avoiding over-engineering.

---

## Recommended Stack

### Core Framework & Language

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **Node.js** | 22 LTS | Runtime | Current LTS with native ESM, fetch API, improved performance |
| **TypeScript** | ^5.9.3 | Language | Type safety, better IDE support, catches errors at compile time |
| **tsx** | ^4.21.0 | TS execution | Zero-config TypeScript execution, faster than ts-node |

**Why TypeScript over JavaScript:**
- Website analysis involves complex data structures (audit results, scores, recommendations)
- Type safety prevents runtime errors in grading logic
- Better refactoring support as the codebase grows
- Modern Node.js ecosystem has moved to TypeScript-first

### Browser Automation

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **Puppeteer** | ^24.35.0 | Browser control | Lighter than Playwright, excellent Chrome DevTools Protocol access, sufficient for single-page analysis |

**Why Puppeteer over Playwright:**
- Puppeteer is ~30% smaller bundle size
- For website analysis (not cross-browser testing), Chrome-only is sufficient
- Better integration with Lighthouse (both Google projects)
- Simpler API for screenshot/PDF generation
- `puppeteer-extra-plugin-stealth` available for anti-bot bypass

**When to consider Playwright instead:**
- If you need Firefox/Safari rendering analysis
- If you're building a testing-focused tool

### HTML Parsing

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **Cheerio** | ^1.1.2 | HTML/DOM parsing | 70% faster than JSDOM, jQuery-like API, wraps parse5 |

**Why Cheerio over JSDOM:**
- Static HTML analysis (SEO, structure, content) doesn't need JS execution
- Significantly faster (70% in benchmarks) and lighter
- Familiar jQuery syntax reduces learning curve
- Puppeteer handles JS-rendered content; Cheerio parses the result

**Usage pattern:**
```typescript
const html = await page.content(); // Puppeteer gets rendered HTML
const $ = cheerio.load(html);      // Cheerio parses it fast
const h1Count = $('h1').length;    // jQuery-like analysis
```

### CLI Framework

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **Commander** | ^14.0.2 | CLI parsing | Lightweight, battle-tested, 26k+ GitHub stars, sufficient for medium complexity |

**Why Commander over Yargs or Oclif:**
- **Yargs:** More complex parsing, but overkill for a focused CLI tool
- **Oclif:** Enterprise-grade with plugins, too heavy for a single-purpose tool
- Commander is right-sized: simple API, good TypeScript support, extensible when needed

### HTTP Client

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **axios** | ^1.13.2 | HTTP requests | Interceptors, automatic retries, works in browser & Node, mature ecosystem |

**Why axios over native fetch or got:**
- Built-in request/response interceptors (useful for logging, auth)
- Automatic JSON transformation
- Better error handling with detailed error objects
- Widely adopted, extensive documentation
- Native `fetch` lacks interceptors; `got` is Node-only

### Validation

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **Zod** | ^4.3.5 | Schema validation | TypeScript-first, infers types from schemas, excellent DX |

**Why Zod over AJV:**
- TypeScript types automatically derived from schemas
- Simpler API for common validation patterns
- AJV is 5-18x faster but performance is negligible for CLI input validation
- Zod's DX advantage outweighs raw speed for this use case

---

## Domain-Specific Libraries

### SEO & Crawlability Analysis

| Library | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| **robots-parser** | ^3.0.1 | Parse robots.txt | HIGH - Maintained, TypeScript defs, wildcard support |
| **sitemapper** | ^4.0.2 | Parse sitemap.xml | HIGH - Handles sitemap indexes, gzip |

### Accessibility Testing

| Library | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| **axe-core** | ^4.11.1 | WCAG compliance testing | HIGH - Industry standard, finds 57% of WCAG issues |
| **@axe-core/puppeteer** | ^4.11.0 | Puppeteer integration | HIGH - Official integration |

**Note:** Pa11y (^9.0.1) is an alternative that can run both HTML Code Sniffer and axe-core, but direct axe-core integration is simpler for programmatic use.

### Performance Analysis

| Library | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| **lighthouse** | ^13.0.1 | Performance audits | HIGH - Google's official tool, comprehensive |

**Important Lighthouse changes (2025):**
- Lighthouse 13 (October 2025) will switch to "insights" audit format
- PageSpeed Insights API free tier: 25,000 tests/day
- CrUX real-world data being moved to separate CrUX API

### CSS Analysis

| Library | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| **postcss** | ^8.5.6 | CSS parsing/analysis | HIGH - Industry standard, extensible |

---

## CLI Output & Reporting

### Terminal Output

| Library | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| **chalk** | ^5.6.2 | Colored output | HIGH - No dependencies, ESM-only |
| **ora** | ^9.1.0 | Spinners/progress | HIGH - Async-friendly, customizable |
| **cli-table3** | ^0.6.5 | ASCII tables | MEDIUM - Stable but less maintained |

**Note on chalk 5.x:** ESM-only. If using CommonJS, use chalk@4.x or dynamic import.

### HTML Report Generation

| Library | Version | Purpose | Rationale |
|---------|---------|---------|-----------|
| **Handlebars** | ^4.7.8 | HTML templating | Precompiled templates, partials, helpers, logic-less |

**Why Handlebars over EJS or Nunjucks:**
- **EJS:** Too simple, no partials, doesn't scale well
- **Nunjucks:** More powerful but steeper learning curve, overkill
- Handlebars: Sweet spot - precompiled performance, reusable partials for report sections, custom helpers for grade formatting

---

## Development Dependencies

### Testing

| Library | Version | Purpose | Rationale |
|---------|---------|---------|-----------|
| **Vitest** | ^4.0.17 | Test runner | 10-20x faster than Jest, native TS/ESM, Jest-compatible API |

**Why Vitest over Jest:**
- Native TypeScript support without ts-jest
- Native ESM without configuration
- Watch mode is significantly faster
- Same expect/describe/it API (easy migration if needed)

### Code Quality

| Library | Version | Purpose | Rationale |
|---------|---------|---------|-----------|
| **ESLint** | ^9.39.2 | Linting | Flat config in v9, TypeScript-ESLint integration |
| **@typescript-eslint/eslint-plugin** | latest | TS linting rules | Official TypeScript linting |
| **Prettier** | latest | Formatting | Opinionated, integrates with ESLint |

### Build & Types

| Library | Version | Purpose | Rationale |
|---------|---------|---------|-----------|
| **@types/node** | ^25.0.9 | Node.js types | Type definitions |
| **tsup** | latest | Bundling | ESBuild-powered, zero-config TS bundling |

---

## Optional API Enrichment

For the optional Lighthouse/PageSpeed API integration:

### PageSpeed Insights API

```typescript
// Free tier: 25,000 requests/day, 240/minute
const PSI_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';

// API key optional for testing, required for production volume
```

### CrUX API (Real User Metrics)

```typescript
// For real-world performance data
// Requires API key
const CRUX_ENDPOINT = 'https://chromeuxreport.googleapis.com/v1/records:queryRecord';
```

---

## What to Avoid

### Avoid: Crawlee

**What it is:** Comprehensive crawling framework (Apify)
**Why not:** Overkill for single-page analysis. Includes queue management, proxy rotation, session handling - features you don't need. Adds complexity without benefit.

### Avoid: JSDOM

**What it is:** Full browser DOM implementation
**Why not:** 2-3x slower than Cheerio, heavy dependencies. Use Puppeteer for JS execution, Cheerio for parsing.

### Avoid: Oclif

**What it is:** Enterprise CLI framework (Salesforce)
**Why not:** Plugin system, code generation, complex structure - designed for large CLIs with subcommands. Commander is right-sized.

### Avoid: node-fetch

**What it is:** Fetch polyfill for Node
**Why not:** Native `fetch` available since Node 18. If you need interceptors, use axios instead.

### Avoid: Jest

**What it is:** Test runner
**Why not:** Slower with TypeScript, requires ts-jest configuration, ESM support still experimental. Vitest is faster and simpler for TS projects.

### Avoid: Pug

**What it is:** Template engine with indentation syntax
**Why not:** Unfamiliar syntax, harder to maintain. Handlebars templates look like HTML.

### Avoid: got-scraping / got

**What it is:** HTTP client for Node
**Why not:** Node-only, steeper learning curve. For a CLI tool that may have browser-based counterpart later, axios is more versatile.

---

## Installation Commands

### Core Dependencies

```bash
npm install puppeteer cheerio commander axios zod handlebars chalk ora cli-table3 robots-parser sitemapper axe-core @axe-core/puppeteer lighthouse postcss
```

### Development Dependencies

```bash
npm install -D typescript tsx @types/node vitest eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser tsup prettier
```

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "declaration": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Confidence Assessment

| Component | Confidence | Verification |
|-----------|------------|--------------|
| Puppeteer | HIGH | npm version verified (24.35.0), extensive documentation, Google-maintained |
| Cheerio | HIGH | npm version verified (1.1.2), industry standard, active development |
| Commander | HIGH | npm version verified (14.0.2), 26k GitHub stars, battle-tested |
| TypeScript | HIGH | npm version verified (5.9.3), industry standard |
| Handlebars | HIGH | npm version verified (4.7.8), mature, stable API |
| Zod | HIGH | npm version verified (4.3.5), TypeScript-first, active development |
| axios | HIGH | npm version verified (1.13.2), widely adopted |
| Lighthouse | HIGH | npm version verified (13.0.1), Google official, actively updated |
| axe-core | HIGH | npm version verified (4.11.1), Deque-maintained, industry standard |
| Vitest | HIGH | npm version verified (4.0.17), modern standard for TS testing |
| chalk/ora | HIGH | npm versions verified, stable, well-maintained |
| robots-parser | MEDIUM | npm version verified (3.0.1), smaller ecosystem but functional |
| sitemapper | MEDIUM | npm version verified (4.0.2), adequate but less actively maintained |

---

## Sources

### Browser Automation
- [Playwright vs Puppeteer comparison (Apify)](https://blog.apify.com/playwright-vs-puppeteer/)
- [Cheerio vs Puppeteer (Proxyway)](https://proxyway.com/guides/cheerio-vs-puppeteer-for-web-scraping)
- [Best JavaScript web scraping libraries (Apify)](https://blog.apify.com/best-javascript-web-scraping-libraries/)

### HTML Parsing
- [Cheerio official site](https://cheerio.js.org/)
- [JSDOM vs Cheerio (ZenRows)](https://www.zenrows.com/blog/jsdom-vs-cheerio)
- [Best NodeJS HTML parsing libraries (ScrapeOps)](https://scrapeops.io/nodejs-web-scraping-playbook/best-nodejs-html-parsing-libraries/)

### CLI Frameworks
- [Commander vs Yargs vs Oclif (npm-compare)](https://npm-compare.com/commander,oclif,vorpal,yargs)
- [Node CLI frameworks (Medium)](https://ibrahim-haouari.medium.com/building-cli-applications-made-easy-with-these-nodejs-frameworks-2c06d1ff7a51)
- [oclif official docs](https://oclif.io/)

### HTTP Clients
- [Axios vs Fetch 2025 (LogRocket)](https://blog.logrocket.com/axios-vs-fetch-2025/)
- [Axios vs Got vs Fetch (ZenRows)](https://www.zenrows.com/blog/axios-vs-got-vs-fetch)

### Validation
- [Zod vs AJV comparison (Medium)](https://medium.com/@khanshahid9283/ajv-vs-class-validator-vs-joi-vs-yup-vs-zod-a-runtime-validator-comparison-051ca71c44f1)
- [TypeBox vs Zod (Better Stack)](https://betterstack.com/community/guides/scaling-nodejs/typebox-vs-zod/)

### Testing
- [Vitest vs Jest 2025 (Medium)](https://medium.com/@ruverd/jest-vs-vitest-which-test-runner-should-you-use-in-2025-5c85e4f2bda9)
- [Vitest vs Jest (Better Stack)](https://betterstack.com/community/guides/scaling-nodejs/vitest-vs-jest/)

### Lighthouse & Performance
- [Lighthouse documentation (Chrome Developers)](https://developer.chrome.com/docs/lighthouse/overview/)
- [Lighthouse insights migration (Chrome Developers)](https://developer.chrome.com/blog/moving-lighthouse-to-insights)
- [PageSpeed Insights API (Google Developers)](https://developers.google.com/speed/docs/insights/v5/get-started)

### Accessibility
- [axe-core GitHub](https://github.com/dequelabs/axe-core)
- [Pa11y GitHub](https://github.com/pa11y/pa11y)
- [Accessibility testing comparison (Abstracta)](https://abstracta.us/blog/accessibility-testing/automated-accessibility-testing-comparing-axe-wdio-and-pa11y-ci/)

### Template Engines
- [Template engines comparison (npm-compare)](https://npm-compare.com/ejs,handlebars,nunjucks,pug)
- [Top 10 template engines 2025](https://beyondthestack.hashnode.dev/top-10-template-engines)
