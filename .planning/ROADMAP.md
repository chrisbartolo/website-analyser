# Roadmap: Website Analyser

## Overview

Website Analyser follows a four-phase progression from CLI foundation through complete analysis coverage to final report output. Phase 1 establishes the CLI interface and browser automation infrastructure. Phase 2 builds data gatherers and core auditors (SEO, Performance, Security). Phase 3 expands to all 9 analysis categories. Phase 4 delivers the grading system and professional HTML reports with branding support.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3, 4): Planned milestone work
- Decimal phases (e.g., 2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - CLI interface, URL handling, browser driver infrastructure
- [x] **Phase 2: Core Analysis** - Data gathering plus SEO, Performance, Security auditors
- [x] **Phase 3: Complete Coverage** - Remaining 6 category auditors (UX, Mobile, Content, Best Practices, Crawlability, Responsiveness)
- [x] **Phase 4: Grading & Reporting** - Scoring system and professional HTML report generation

## Phase Details

### Phase 1: Foundation
**Goal**: User can run CLI with a URL and see the tool fetch page data using headless browser
**Depends on**: Nothing (first phase)
**Requirements**: CLI-01, CLI-02, CLI-03, CLI-04
**Success Criteria** (what must be TRUE):
  1. User can run `website-analyser https://example.com` and see the scan begin
  2. User can specify `--output ./reports` and see the directory created/validated
  3. User sees progress output during scan (not silent execution)
  4. User receives clear error message when providing invalid URL
  5. Browser automation successfully fetches rendered page content (not just raw HTML)
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Project setup: TypeScript ESM config, dependencies, directory structure
- [x] 01-02-PLAN.md — CLI & Browser: Commander CLI, URL validation, Puppeteer browser, progress output

### Phase 2: Core Analysis
**Goal**: User gets SEO, Performance, and Security audit results with findings and recommendations
**Depends on**: Phase 1
**Requirements**: SEO-01, SEO-02, SEO-03, SEO-04, SEO-05, SEO-06, SEO-07, SEO-08, PERF-01, PERF-02, PERF-03, PERF-04, PERF-05, SEC-01, SEC-02, SEC-03, SEC-04
**Success Criteria** (what must be TRUE):
  1. User sees SEO findings (meta tags, headings, canonical, robots.txt, sitemap, alt text, structured data)
  2. User sees Performance metrics (Core Web Vitals, load metrics, image optimization, render-blocking resources)
  3. User sees Security findings (HTTPS status, mixed content, security headers, cookie attributes)
  4. Each finding includes actionable recommendation with code example where applicable
  5. Optional PageSpeed Insights API enrichment works when API key provided
**Plans**: 6 plans

Plans:
- [x] 02-01-PLAN.md — Foundation: Dependencies, type definitions, Cheerio loader utility
- [x] 02-02-PLAN.md — SEO Part 1: Meta tags, Open Graph, headings, canonical analyzers
- [x] 02-03-PLAN.md — SEO Part 2: Image alt text, structured data, robots.txt, sitemap analyzers
- [x] 02-04-PLAN.md — Performance: Lighthouse runner, image optimization, blocking resources, PageSpeed Insights
- [x] 02-05-PLAN.md — Security: SSL, headers, mixed content, cookie analyzers
- [x] 02-06-PLAN.md — Integration: Wire all analyzers into CLI, display findings

### Phase 3: Complete Coverage
**Goal**: User gets full 9-category analysis covering all aspects of website quality
**Depends on**: Phase 2
**Requirements**: MOB-01, MOB-02, UX-01, UX-02, UX-03, UX-04, CONT-01, CONT-02, CONT-03, CONT-04, BEST-01, BEST-02, BEST-03, BEST-04, BEST-05, RESP-01, CRAWL-01, CRAWL-02, CRAWL-03
**Success Criteria** (what must be TRUE):
  1. User sees Mobile Optimization findings (viewport, mobile-friendly test)
  2. User sees User Experience findings (navigation, link visibility, click depth, page hierarchy)
  3. User sees Content Architecture findings (readability, reading level, heading hierarchy, content organization)
  4. User sees Best Practices findings (HTML validity, accessibility basics, keyboard navigation, broken links, redirect chains)
  5. User sees Responsiveness findings (layout behavior at mobile/tablet/desktop breakpoints)
  6. User sees Crawlability findings (internal linking, orphan pages, crawl traps)
**Plans**: 11 plans

Plans:
- [x] 03-01-PLAN.md — Foundation: Type definitions, text-readability-ts dependency
- [x] 03-02-PLAN.md — Mobile: Viewport analyzer (MOB-01), Mobile audit from Lighthouse (MOB-02)
- [x] 03-03-PLAN.md — Content Part 1: Contrast from Lighthouse (CONT-01), Readability scoring (CONT-02)
- [x] 03-04-PLAN.md — Content Part 2: Heading hierarchy (CONT-03), Content density (CONT-04), orchestrator
- [x] 03-05-PLAN.md — UX Part 1: Navigation analyzer (UX-01), Link visibility (UX-02)
- [x] 03-06-PLAN.md — UX Part 2: Click depth (UX-03), Page hierarchy (UX-04), orchestrator
- [x] 03-07-PLAN.md — Best Practices Part 1: HTML structure (BEST-01), Accessibility from Lighthouse (BEST-02)
- [x] 03-08-PLAN.md — Best Practices Part 2: Keyboard nav (BEST-03), Broken links (BEST-04), Redirects (BEST-05), orchestrator
- [x] 03-09-PLAN.md — Responsiveness: Breakpoint testing via Puppeteer (RESP-01)
- [x] 03-10-PLAN.md — Crawlability: Internal links (CRAWL-01), Orphan pages (CRAWL-02), Crawl traps (CRAWL-03)
- [x] 03-11-PLAN.md — Integration: Wire all 6 new analyzers into main analyzer, update CLI display

### Phase 4: Grading & Reporting
**Goal**: User receives professional HTML report with A-F grades per category and branded output
**Depends on**: Phase 3
**Requirements**: GRADE-01, GRADE-02, GRADE-03, RPT-01, RPT-02, RPT-03, RPT-04, RPT-05
**Success Criteria** (what must be TRUE):
  1. User sees A-F letter grade for each of 9 categories based on defined thresholds
  2. User sees overall site grade (weighted average across categories)
  3. Each issue shows severity level (Error/Warning/Notice)
  4. HTML report opens in browser with professional layout and all findings
  5. User can configure branding (logo, colors, company name) via config file
  6. JSON output available for programmatic access / CI integration
**Plans**: 7 plans

Plans:
- [x] 04-01-PLAN.md — Foundation: Type definitions (grades.ts, config.ts), thresholds module
- [x] 04-02-PLAN.md — Grading: Category scoring and weighted average calculation
- [x] 04-03-PLAN.md — Branding: Config file loader (.website-analyser.json)
- [x] 04-04-PLAN.md — HTML Templates: CSS styles and reusable components
- [x] 04-05-PLAN.md — HTML Generator: Full report generation with executive summary
- [x] 04-06-PLAN.md — JSON Export: CI-friendly JSON output
- [x] 04-07-PLAN.md — Integration: Wire grading and reporting into CLI, add --format flag

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 2/2 | Complete | 2025-01-21 |
| 2. Core Analysis | 6/6 | Complete | 2026-01-21 |
| 3. Complete Coverage | 11/11 | Complete | 2026-01-21 |
| 4. Grading & Reporting | 7/7 | Complete | 2026-01-21 |

## Requirement Coverage

| Requirement | Phase | Description |
|-------------|-------|-------------|
| CLI-01 | 1 | User can run CLI with URL argument and depth flag |
| CLI-02 | 1 | User can specify output directory for reports |
| CLI-03 | 1 | CLI displays progress during scan |
| CLI-04 | 1 | CLI handles invalid URLs gracefully |
| SEO-01 | 2 | Analyze meta tags (title, description, keywords, robots) |
| SEO-02 | 2 | Analyze Open Graph and Twitter Card tags |
| SEO-03 | 2 | Analyze heading structure (H1-H6 hierarchy) |
| SEO-04 | 2 | Check canonical URL presence and correctness |
| SEO-05 | 2 | Check robots.txt presence and validity |
| SEO-06 | 2 | Check sitemap.xml presence and validity |
| SEO-07 | 2 | Analyze image alt text coverage |
| SEO-08 | 2 | Validate structured data (Schema.org / JSON-LD) |
| PERF-01 | 2 | Measure Core Web Vitals (LCP, INP, CLS) via Lighthouse |
| PERF-02 | 2 | Measure load metrics (FCP, TTFB, Speed Index, TBT) |
| PERF-03 | 2 | Analyze image optimization (size, format, compression) |
| PERF-04 | 2 | Detect render-blocking resources (CSS, JS) |
| PERF-05 | 2 | Optional API enrichment with PageSpeed Insights |
| SEC-01 | 2 | Check HTTPS enforcement and SSL certificate validity |
| SEC-02 | 2 | Detect mixed content issues |
| SEC-03 | 2 | Analyze security headers (HSTS, CSP, X-Frame-Options) |
| SEC-04 | 2 | Check cookie security attributes |
| MOB-01 | 3 | Check viewport meta tag presence and configuration |
| MOB-02 | 3 | Run mobile-friendly test (Lighthouse mobile audit) |
| UX-01 | 3 | Analyze navigation presence and structure |
| UX-02 | 3 | Check link visibility and discoverability |
| UX-03 | 3 | Measure click depth (pages reachable within N clicks) |
| UX-04 | 3 | Analyze page hierarchy and information architecture |
| CONT-01 | 3 | Measure text readability (contrast, font sizes) |
| CONT-02 | 3 | Assess reading level (Flesch-Kincaid or similar) |
| CONT-03 | 3 | Validate heading hierarchy (logical H1-H6 flow) |
| CONT-04 | 3 | Analyze content organization and information density |
| BEST-01 | 3 | Validate HTML structure (doctype, deprecated tags) |
| BEST-02 | 3 | Check accessibility basics (alt text, ARIA, contrast) |
| BEST-03 | 3 | Test keyboard navigation support |
| BEST-04 | 3 | Detect broken internal links |
| BEST-05 | 3 | Analyze redirect chains |
| RESP-01 | 3 | Test layout at common breakpoints (375px, 768px, 1024px+) |
| CRAWL-01 | 3 | Analyze internal linking structure |
| CRAWL-02 | 3 | Check for orphan pages (no internal links) |
| CRAWL-03 | 3 | Detect crawl traps (infinite pagination, calendar loops) |
| GRADE-01 | 4 | Assign A-F grade per category based on thresholds |
| GRADE-02 | 4 | Calculate overall site grade (weighted average) |
| GRADE-03 | 4 | Provide severity levels for issues (Error/Warning/Notice) |
| RPT-01 | 4 | Generate HTML report to output folder |
| RPT-02 | 4 | Include executive summary with overall grades |
| RPT-03 | 4 | Provide actionable recommendations with code examples |
| RPT-04 | 4 | Support branding via config file |
| RPT-05 | 4 | Export JSON results for programmatic access |

**Coverage:** 38/38 requirements mapped (100%)

---
*Created: 2025-01-21*
*Depth: quick (3-5 phases)*
