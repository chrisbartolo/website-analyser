# Project Research Summary

**Project:** Website Analysis CLI Tool
**Domain:** Website Audit / SEO / Performance Analysis
**Researched:** 2026-01-21
**Confidence:** HIGH

## Executive Summary

Website analysis CLI tools follow a well-established three-phase pipeline architecture: **Gather -> Audit -> Report**. This pattern, exemplified by Google Lighthouse, is the industry standard. The recommended stack centers on Puppeteer for browser automation, Cheerio for fast HTML parsing, Commander for CLI, and TypeScript for type safety. This combination balances performance, maintainability, and ecosystem maturity without over-engineering.

The tool will analyze websites across 9 categories (UX, SEO, Performance, Crawlability, Mobile, Content Architecture, Best Practices, Security, Responsiveness) and produce A-F grades with actionable recommendations. Key differentiators include comprehensive coverage (most tools focus on just SEO or performance), CLI-first workflow for CI/CD integration, and white-label branding for professional client deliverables.

Critical risks center on headless browser memory management (Chrome leaks memory in long-running processes), context-blind scoring (penalizing sites for type-appropriate patterns), and generic recommendations that lack actionability. These must be addressed in Phase 1 infrastructure to avoid compounding issues. The research is well-documented with high-confidence sources including Google Lighthouse architecture docs, Puppeteer documentation, and industry-standard tools like Screaming Frog and Semrush.

## Key Findings

### Recommended Stack

The stack prioritizes mature, well-documented libraries with strong TypeScript support. All core dependencies have been version-verified on npm.

**Core technologies:**
- **Puppeteer (24.35.0):** Browser automation - lighter than Playwright, sufficient for single-page analysis, excellent Chrome DevTools Protocol access
- **Cheerio (1.1.2):** HTML parsing - 70% faster than JSDOM, jQuery-like API, parses Puppeteer's rendered output
- **Commander (14.0.2):** CLI framework - right-sized for focused tool, battle-tested, 26k+ GitHub stars
- **TypeScript (5.9.3):** Type safety for complex data structures, catches errors at compile time
- **Handlebars (4.7.8):** HTML report generation - precompiled templates, partials for report sections
- **Lighthouse (13.0.1):** Performance audits - Google's official tool, provides Core Web Vitals
- **axe-core (4.11.1):** Accessibility testing - industry standard, finds 57% of WCAG issues

**Avoid:** Crawlee (overkill), JSDOM (slow), Oclif (too heavy), Jest (Vitest is faster for TS)

### Expected Features

**Must have (table stakes):**
- Performance analysis with Core Web Vitals (LCP, INP, CLS)
- SEO audit (meta tags, headings, canonical URLs, sitemap)
- Security checks (HTTPS, security headers, mixed content)
- Mobile responsiveness (viewport, touch targets)
- Broken link detection
- A-F grading system with overall score
- HTML report output

**Should have (competitive differentiators):**
- Actionable recommendations with code snippets
- Priority scoring (impact vs effort matrix)
- 9-category comprehensive coverage (rare in CLI tools)
- White-label branding for client reports
- CLI-first workflow for CI/CD integration

**Defer (v2+):**
- Multi-page crawling and site architecture
- Historical comparison and progress tracking
- Competitor benchmarking
- AI/LLM visibility analysis
- JavaScript SPA rendering support

### Architecture Approach

The architecture follows Lighthouse's proven Gatherer-Auditor separation. Gatherers collect raw data in parallel (meta tags, performance traces, links), producing an artifacts object. Auditors then evaluate artifacts against rules, producing scores. This separation enables parallel execution, shared data, and testable audits.

**Major components:**
1. **CLI Entry (cli.ts):** Parse arguments, orchestrate pipeline, handle errors
2. **Browser Driver (driver/):** Puppeteer control, Chrome DevTools Protocol access
3. **Gatherer Engine (gatherers/):** Coordinate 9 gatherers in parallel, produce artifacts
4. **Auditor Engine (auditors/):** Run 9 category auditors against artifacts
5. **Scorer (scoring/):** Calculate A-F grades from audit results
6. **Report Generator (report/):** Transform scores to HTML/JSON output

**Key patterns:**
- Config-driven scoring (weights and thresholds in config, not code)
- Plugin architecture for audits (self-registering modules)
- Graceful API degradation (PageSpeed Insights optional, local-only works)

### Critical Pitfalls

1. **Headless Browser Memory Leaks** — Use incognito browser contexts (not new browsers per request), implement proper cleanup with signal handling, block unnecessary resources. Address in Phase 1.

2. **Scoring Without Context** — Detect website type (e-commerce, blog, SPA), adjust scoring weights accordingly, flag scores as "typical for this site type." Address in Phase 2.

3. **Dynamic Content Blindness** — Always use headless browser, wait for network idle (not just DOM ready), detect SPA frameworks and adjust waiting strategy. Address in Phase 1.

4. **Generic Recommendations** — Every finding must include What, Where, Why, How with code snippets. Template the recommendation format and enforce across all analyzers.

5. **Score Inconsistency** — Run multiple tests (3-5 runs), report average with variance, document that 10-15 point variance is normal. Build statistical rigor into grading.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation
**Rationale:** Everything depends on URL handling, browser automation, and basic CLI. Memory management and robots.txt respect must be foundational.
**Delivers:** CLI that accepts URL, launches headless browser, extracts raw HTML, outputs basic JSON
**Addresses:** URL validation, browser driver, basic crawling infrastructure
**Avoids:** Memory leak pitfall (implement cleanup from day one), rate limiting issues (respect robots.txt from start)

### Phase 2: Data Gathering
**Rationale:** Auditors need artifacts to audit. Build all 9 gatherers before any auditors.
**Delivers:** Complete artifacts object with meta, performance, links, security, mobile, content data
**Uses:** Puppeteer, Cheerio, Lighthouse (for performance trace)
**Implements:** Gatherer engine, all 9 gatherers running in parallel

### Phase 3: Core Analysis
**Rationale:** Start with highest-value auditors: SEO, Performance, Security. These are most commonly requested.
**Delivers:** 3 category scores with audit results and recommendations
**Addresses:** SEO audit (meta tags, headings), Performance audit (Core Web Vitals), Security audit (HTTPS, headers)
**Avoids:** Context-blind scoring (implement site type detection), generic recommendations (enforce What/Where/Why/How template)

### Phase 4: Complete Coverage
**Rationale:** Expand to all 9 categories. Architecture supports parallel development.
**Delivers:** Full 9-category analysis (UX, Mobile, Crawlability, Content Architecture, Best Practices, Responsiveness)
**Implements:** Remaining 6 category auditors

### Phase 5: Scoring and Grading
**Rationale:** Need all auditors complete before final scoring. Implement statistical rigor.
**Delivers:** A-F grades per category, overall grade, weighted scoring
**Avoids:** Score inconsistency (multiple runs, variance reporting)

### Phase 6: Report Generation
**Rationale:** Need complete scored data before formatting. Reports are the final deliverable.
**Delivers:** HTML report with branding, JSON output for CI/CD, console summary
**Avoids:** Report brittleness (cross-platform testing from start)

### Phase Ordering Rationale

- **Phase 1 before all:** Browser driver is shared dependency; memory issues compound if not addressed early
- **Phase 2 before 3-4:** Gatherer-Auditor separation requires all data before analysis
- **Phase 3 before 4:** Start with highest-value categories to get feedback; expand horizontally
- **Phase 5 after 4:** Scoring requires all audit results
- **Phase 6 last:** Report transforms final output; can't build without complete data

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Core Analysis):** Context-aware scoring for different site types needs heuristics development
- **Phase 4 (UX, Content Architecture):** Subjective criteria need clear heuristics; less documented than SEO/Performance

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Well-documented Puppeteer patterns, established CLI conventions
- **Phase 2 (Data Gathering):** Lighthouse architecture provides clear gatherer patterns
- **Phase 6 (Report Generation):** Standard Handlebars templating, established HTML report patterns

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All versions npm-verified, well-documented libraries, active maintenance |
| Features | HIGH | Based on Lighthouse, Semrush, Screaming Frog - industry standards |
| Architecture | HIGH | Lighthouse architecture docs, proven Gatherer-Auditor pattern |
| Pitfalls | MEDIUM-HIGH | Multiple sources cross-referenced, some edge cases may emerge |

**Overall confidence:** HIGH

### Gaps to Address

- **Site type detection heuristics:** Research didn't specify exactly how to detect e-commerce vs blog vs SPA. May need empirical testing during Phase 3.
- **UX scoring criteria:** Most subjective category. Need to define specific, measurable heuristics.
- **Content Architecture scoring:** Less documented than SEO/Performance. May need to develop proprietary methodology.
- **Multi-page crawling scope:** Deferred to v2, but Phase 1 architecture should not preclude future expansion.

## Sources

### Primary (HIGH confidence)
- [Google Lighthouse Architecture](https://github.com/GoogleChrome/lighthouse/blob/main/docs/architecture.md) — Gatherer-Auditor pattern, pipeline design
- [Puppeteer Documentation](https://pptr.dev/) — Browser automation, memory management
- [Cheerio Official](https://cheerio.js.org/) — HTML parsing patterns
- [Commander.js](https://github.com/tj/commander.js) — CLI framework
- [axe-core](https://github.com/dequelabs/axe-core) — Accessibility testing

### Secondary (MEDIUM confidence)
- [Screaming Frog SEO Spider](https://www.screamingfrog.co.uk/seo-spider/) — Feature scope, crawling patterns
- [Semrush Site Audit](https://www.semrush.com/blog/seo-audit-tools/) — Audit methodology
- [Google PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about) — Performance methodology
- [Puppeteer Memory Leak Journey](https://medium.com/@matveev.dina/the-hidden-cost-of-headless-browsers-a-puppeteer-memory-leak-journey-027e41291367) — Memory management pitfalls

### Tertiary (Supporting)
- [npm-compare](https://npm-compare.com/) — Library comparisons
- [SearchEngineJournal](https://www.searchenginejournal.com/) — SEO industry practices
- [W3C Accessibility Tools](https://www.w3.org/WAI/test-evaluate/tools/list/) — WCAG compliance

---
*Research completed: 2026-01-21*
*Ready for roadmap: yes*
