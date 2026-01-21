# Requirements: Website Analyser

**Defined:** 2025-01-21
**Core Value:** Deliver comprehensive, professional website audits that clients can understand and act on

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### CLI & Core

- [x] **CLI-01**: User can run CLI with URL argument and depth flag (quick/deep)
- [x] **CLI-02**: User can specify output directory for reports
- [x] **CLI-03**: CLI displays progress during scan
- [x] **CLI-04**: CLI handles invalid URLs gracefully with clear error messages

### SEO

- [ ] **SEO-01**: Analyze meta tags (title, description, keywords, robots)
- [ ] **SEO-02**: Analyze Open Graph and Twitter Card tags
- [ ] **SEO-03**: Analyze heading structure (H1-H6 hierarchy, single H1 rule)
- [ ] **SEO-04**: Check for canonical URL presence and correctness
- [ ] **SEO-05**: Check robots.txt presence and validity
- [ ] **SEO-06**: Check sitemap.xml presence and validity
- [ ] **SEO-07**: Analyze image alt text coverage
- [ ] **SEO-08**: Validate structured data (Schema.org / JSON-LD)

### Performance

- [ ] **PERF-01**: Measure Core Web Vitals (LCP, INP, CLS) via Lighthouse
- [ ] **PERF-02**: Measure load metrics (FCP, TTFB, Speed Index, Total Blocking Time)
- [ ] **PERF-03**: Analyze image optimization (size, format, compression)
- [ ] **PERF-04**: Detect render-blocking resources (CSS, JS)
- [ ] **PERF-05**: Optional API enrichment with PageSpeed Insights if API key provided

### Security

- [ ] **SEC-01**: Check HTTPS enforcement and SSL certificate validity
- [ ] **SEC-02**: Detect mixed content issues
- [ ] **SEC-03**: Analyze security headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options)
- [ ] **SEC-04**: Check cookie security attributes (Secure, HttpOnly, SameSite)

### Mobile Optimization

- [ ] **MOB-01**: Check viewport meta tag presence and configuration
- [ ] **MOB-02**: Run mobile-friendly test (Lighthouse mobile audit)

### User Experience

- [ ] **UX-01**: Analyze navigation presence and structure
- [ ] **UX-02**: Check link visibility and discoverability
- [ ] **UX-03**: Measure click depth (pages reachable within N clicks)
- [ ] **UX-04**: Analyze page hierarchy and information architecture

### Content Architecture

- [ ] **CONT-01**: Measure text readability (contrast, font sizes)
- [ ] **CONT-02**: Assess reading level (Flesch-Kincaid or similar)
- [ ] **CONT-03**: Validate heading hierarchy (logical H1-H6 flow)
- [ ] **CONT-04**: Analyze content organization and information density

### Best Practices

- [ ] **BEST-01**: Validate HTML structure (doctype, deprecated tags)
- [ ] **BEST-02**: Check accessibility basics (alt text, ARIA labels, color contrast)
- [ ] **BEST-03**: Test keyboard navigation support
- [ ] **BEST-04**: Detect broken internal links
- [ ] **BEST-05**: Analyze redirect chains

### Responsiveness

- [ ] **RESP-01**: Test layout at common breakpoints (mobile 375px, tablet 768px, desktop 1024px+)

### Crawlability

- [ ] **CRAWL-01**: Analyze internal linking structure
- [ ] **CRAWL-02**: Check for orphan pages (pages with no internal links)
- [ ] **CRAWL-03**: Detect crawl traps (infinite pagination, calendar loops)

### Grading & Scoring

- [ ] **GRADE-01**: Assign A-F grade per category based on defined thresholds
- [ ] **GRADE-02**: Calculate overall site grade (weighted average)
- [ ] **GRADE-03**: Provide severity levels for issues (Error/Warning/Notice)

### Reporting

- [ ] **RPT-01**: Generate HTML report to output folder
- [ ] **RPT-02**: Include executive summary with overall grades
- [ ] **RPT-03**: Provide actionable recommendations with code examples
- [ ] **RPT-04**: Support branding via config file (logo, colors, company name)
- [ ] **RPT-05**: Export JSON results for programmatic access

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Mobile Enhancements

- **MOB-03**: Check touch target sizes and spacing
- **MOB-04**: Analyze responsive image implementation (srcset)

### UX Enhancements

- **UX-05**: Validate form labels and error states
- **UX-06**: Analyze CTA visibility and placement

### Responsiveness Enhancements

- **RESP-02**: Track layout stability (CLS) across breakpoints
- **RESP-03**: Detect overflow and scrollbar issues

### Multi-Site Features

- **MULTI-01**: Compare multiple URLs in single report
- **MULTI-02**: Competitor benchmarking

### Historical Features

- **HIST-01**: Track improvements over time
- **HIST-02**: Before/after comparison reports

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Web interface | CLI-first for v1; web UI adds significant complexity |
| Automated fixes | Dangerous to auto-modify sites; provide recommendations only |
| Session recording / heatmaps | Requires JS injection, privacy concerns, out of scope |
| Backlink analysis | Requires external APIs (Ahrefs, Moz), subscription costs |
| Keyword research | Requires SERP APIs; focused on technical audit, not content strategy |
| AI/LLM content analysis | Hype over substance; use deterministic, verifiable checks |
| PDF export | HTML sufficient for v1; PDF can be added later |
| Continuous monitoring | Requires scheduling infrastructure; manual runs only |
| Full site crawling | Single-page + limited crawl for v1; full crawl adds complexity |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CLI-01 | 1 | Complete |
| CLI-02 | 1 | Complete |
| CLI-03 | 1 | Complete |
| CLI-04 | 1 | Complete |
| SEO-01 | 2 | Pending |
| SEO-02 | 2 | Pending |
| SEO-03 | 2 | Pending |
| SEO-04 | 2 | Pending |
| SEO-05 | 2 | Pending |
| SEO-06 | 2 | Pending |
| SEO-07 | 2 | Pending |
| SEO-08 | 2 | Pending |
| PERF-01 | 2 | Pending |
| PERF-02 | 2 | Pending |
| PERF-03 | 2 | Pending |
| PERF-04 | 2 | Pending |
| PERF-05 | 2 | Pending |
| SEC-01 | 2 | Pending |
| SEC-02 | 2 | Pending |
| SEC-03 | 2 | Pending |
| SEC-04 | 2 | Pending |
| MOB-01 | 3 | Pending |
| MOB-02 | 3 | Pending |
| UX-01 | 3 | Pending |
| UX-02 | 3 | Pending |
| UX-03 | 3 | Pending |
| UX-04 | 3 | Pending |
| CONT-01 | 3 | Pending |
| CONT-02 | 3 | Pending |
| CONT-03 | 3 | Pending |
| CONT-04 | 3 | Pending |
| BEST-01 | 3 | Pending |
| BEST-02 | 3 | Pending |
| BEST-03 | 3 | Pending |
| BEST-04 | 3 | Pending |
| BEST-05 | 3 | Pending |
| RESP-01 | 3 | Pending |
| CRAWL-01 | 3 | Pending |
| CRAWL-02 | 3 | Pending |
| CRAWL-03 | 3 | Pending |
| GRADE-01 | 4 | Pending |
| GRADE-02 | 4 | Pending |
| GRADE-03 | 4 | Pending |
| RPT-01 | 4 | Pending |
| RPT-02 | 4 | Pending |
| RPT-03 | 4 | Pending |
| RPT-04 | 4 | Pending |
| RPT-05 | 4 | Pending |

**Coverage:**
- v1 requirements: 38 total
- Mapped to phases: 38
- Unmapped: 0

---
*Requirements defined: 2025-01-21*
*Last updated: 2025-01-21 after roadmap creation*
