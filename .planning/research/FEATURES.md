# Features Research: Website Analysis CLI Tool

**Domain:** Website Audit / Analysis Tool (CLI)
**Researched:** 2026-01-21
**Overall Confidence:** HIGH (verified via multiple authoritative sources)

---

## Table Stakes

Features users expect from any website analysis tool. Missing these = product feels incomplete or unprofessional.

### Core Analysis Categories

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Performance Analysis** | Lighthouse/PageSpeed set the standard; users expect Core Web Vitals (LCP, INP, CLS), load times, Speed Index | Medium | Leverage Lighthouse Node module; well-documented API |
| **SEO Audit** | Every competitor offers this; meta tags, headings, canonical URLs, sitemap presence | Medium | 100+ checks is table stakes per Semrush |
| **Mobile Responsiveness** | 60%+ traffic is mobile; Google prioritizes mobile-first indexing | Medium | Viewport testing, touch target sizes, responsive breakpoints |
| **Security Checks** | HTTPS, mixed content, security headers are baseline expectations | Low-Medium | SSL certificate validation, HSTS, CSP headers |
| **Broken Link Detection** | Fundamental crawling feature; every tool offers this | Low | 4xx/5xx status codes, redirect chains |
| **Accessibility Basics** | WCAG compliance increasingly legally required; basic checks expected | Medium | Alt text, color contrast, form labels, keyboard nav |
| **Page Speed Metrics** | Users explicitly expect load time measurements | Medium | FCP, LCP, TTFB, Total Blocking Time |
| **HTML Report Output** | Professional deliverable for client audits | Medium | Must be polished, branded, readable |
| **Grading System** | HubSpot Website Grader established 0-100 scoring; A-F grades familiar | Low | Simple threshold-based grading per category |

### Technical Checks (Minimum Viable)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Meta Tag Analysis** | Title, description, Open Graph, Twitter Cards | Low | String extraction and length validation |
| **Heading Structure** | H1-H6 hierarchy, single H1 rule | Low | DOM parsing |
| **Image Optimization** | Missing alt text, oversized images, modern formats | Low-Medium | Size checks, format detection |
| **Robots.txt & Sitemap** | Basic crawlability signals | Low | File presence and validity |
| **Canonical URL Check** | Duplicate content prevention | Low | Tag presence and correctness |
| **Mobile Viewport Meta** | Mobile rendering basics | Low | viewport meta tag validation |
| **HTTPS Enforcement** | Security baseline since 2018 | Low | Certificate and redirect checks |

**Source:** Based on common features across [Semrush](https://www.semrush.com/blog/seo-audit-tools/), [SEOptimer](https://www.seoptimer.com/), [Screaming Frog](https://www.screamingfrog.co.uk/seo-spider/), and [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/).

---

## Differentiators

Features that set products apart. Not expected, but highly valued. These create competitive advantage.

### High-Value Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Actionable Recommendations** | Don't just report problems; tell users HOW to fix them with specific code/config examples | Medium | This is what separates professional tools from basic checkers |
| **Priority Scoring** | Impact vs. Effort matrix; "fix this first" guidance | Medium | Semrush/Sitebulb's key differentiator |
| **White-Label Branding** | Custom logos, colors, agency branding on reports | Low-Medium | Critical for professional client deliverables |
| **9-Category Comprehensive Coverage** | Most tools focus on SEO or Performance; covering UX, Content Architecture, Best Practices together is rare | High | Your project's core differentiator |
| **Structured Data Validation** | Schema.org / JSON-LD validation for rich snippets | Medium | Few CLI tools offer this; mostly web-based |
| **Internal Linking Analysis** | Link juice flow, orphan page detection, crawl depth | Medium-High | Screaming Frog's strength; rare in CLI tools |
| **Content Architecture Audit** | Navigation depth, information hierarchy, content organization | Medium-High | Few tools address this; mostly manual UX work |
| **CLI-First Workflow** | Scriptable, CI/CD integration, automation-friendly | Medium | Most tools are web-based; CLI is rare and valuable for devs |

### Medium-Value Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Historical Comparison** | Track improvements over time; show before/after | High | Requires data persistence; defer to post-MVP |
| **Competitor Benchmarking** | How does this site compare to competitors? | High | Requires crawling multiple sites; defer |
| **AI/LLM Visibility Analysis** | How AI engines (ChatGPT, Perplexity) see the brand | Very High | Emerging space per HubSpot AEO Grader; defer |
| **JavaScript Rendering Support** | Audit SPAs and JS-heavy sites correctly | Medium-High | Puppeteer/Playwright integration needed |
| **Custom Rule Engine** | User-defined checks and thresholds | High | Power user feature; defer |
| **PDF Export** | Alternative to HTML for email attachments | Low-Medium | Nice-to-have alongside HTML |
| **Multi-language Reports** | Reports in languages other than English | Medium | Internationalization effort |

### Low-Priority Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Real User Monitoring (RUM)** | Actual user data vs. synthetic tests | Very High | Requires JavaScript injection; out of scope |
| **Continuous Monitoring** | Scheduled scans, alerts on regression | High | Requires infrastructure; defer |
| **API Access** | Programmatic access to audit results | Medium | Nice for integrations; defer |
| **Dashboard/Web UI** | Visual interface for non-CLI users | Very High | Out of scope for CLI tool |

**Source:** Differentiation analysis based on [Sitebulb](https://sitebulb.com/), [Screaming Frog](https://www.screamingfrog.co.uk/seo-spider/tutorials/structured-data-testing-validation/), [HubSpot AEO Grader](https://almcorp.com/blog/hubspot-aeo-grader-guide-2026/).

---

## Anti-Features

Features to deliberately NOT build. Common mistakes in this domain.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Vanity Metrics Without Context** | Raw numbers without meaning (e.g., "1,247 total elements") confuse users | Always pair metrics with thresholds: "47 images missing alt text (CRITICAL)" |
| **Information Overload Reports** | Dumping 500 issues without prioritization overwhelms users | Implement severity levels (Error/Warning/Notice); show summary first, details on demand |
| **False Precision Scores** | "Your SEO score is 73.2456" implies fake precision | Round scores; use letter grades (A-F) for human communication |
| **Automated "Fix" Buttons** | Auto-modifying user's website is dangerous and out of scope | Provide recommendations with code examples; user applies manually |
| **Browser Extension** | Splits focus; requires separate maintenance; Chrome Web Store hassle | Stay CLI-focused; browser DevTools already has Lighthouse |
| **Freemium Upsell Architecture** | Building artificial limitations to upsell premium | Build complete tool; monetize through support/consulting if needed |
| **Over-Reliance on AI Analysis** | "AI says your content is 67% optimized" is meaningless | Use deterministic, verifiable checks; AI is hype in this space |
| **Crawler Without Rate Limiting** | Aggressive crawling can DDoS sites or get IP banned | Implement polite crawling: delays, robots.txt respect, concurrent request limits |
| **Session Recording / Heatmaps** | Requires JavaScript injection, privacy concerns, massive scope creep | Focus on static analysis; leave behavioral analytics to Hotjar/FullStory |
| **Backlink Analysis** | Requires external APIs (Ahrefs, Moz), subscription costs, complex infrastructure | Explicitly out of scope; refer users to dedicated tools |
| **Keyword Research** | Requires SERP APIs, search volume databases, significant infrastructure | Out of scope; focused on technical/UX audit, not content strategy |

**Source:** Anti-patterns identified from [common mistakes analysis](https://acclaim.agency/blog/common-website-audit-mistakes-and-how-to-avoid-them), [technical SEO audit mistakes](https://ignitevisibility.com/technical-seo/), and competitive analysis.

---

## Feature Dependencies

Understanding what depends on what for implementation ordering.

```
FOUNDATION LAYER (Must Build First)
===================================
URL Fetching & HTML Parsing
    |
    +---> Meta Tag Extraction
    |         |
    |         +---> SEO Analysis (titles, descriptions, OG tags)
    |
    +---> DOM Analysis
    |         |
    |         +---> Heading Structure Analysis
    |         +---> Image Analysis (alt text, dimensions)
    |         +---> Link Extraction
    |                   |
    |                   +---> Broken Link Detection
    |                   +---> Internal Linking Analysis
    |
    +---> HTTP Analysis
              |
              +---> Security Checks (HTTPS, headers)
              +---> Redirect Chain Analysis
              +---> Response Time Metrics


CRAWLING LAYER (Requires Foundation)
====================================
Single Page Analysis (above)
    |
    +---> Multi-Page Crawling
              |
              +---> Site Architecture Analysis
              +---> Orphan Page Detection
              +---> Crawl Depth Analysis
              +---> Internal Link Flow


PERFORMANCE LAYER (Parallel Track)
==================================
Lighthouse Integration (Node Module)
    |
    +---> Core Web Vitals (LCP, INP, CLS)
    +---> Performance Score
    +---> Best Practices Score
    +---> Accessibility Score (basic)
    +---> SEO Score (Lighthouse's view)


GRADING LAYER (Requires Analysis Layers)
========================================
Individual Category Analysis
    |
    +---> Score Calculation per Category
              |
              +---> A-F Grade Assignment
              +---> Overall Site Grade
              +---> Recommendation Prioritization


REPORTING LAYER (Requires All Above)
====================================
Graded Analysis Results
    |
    +---> HTML Report Generation
              |
              +---> Branding/Customization
              +---> Actionable Recommendations
              +---> Code Examples for Fixes
```

### Critical Path

1. **URL Fetching + HTML Parsing** - Everything depends on this
2. **DOM Analysis** - Required for SEO, Accessibility, Content Architecture
3. **Lighthouse Integration** - Required for Performance, Best Practices
4. **Scoring System** - Required before report generation
5. **HTML Report Generation** - Final deliverable

---

## Complexity Assessment

Rough complexity for each feature area. Helps with phase planning.

### Low Complexity (1-2 days each)
| Feature | Why Low | Dependencies |
|---------|---------|--------------|
| Meta Tag Extraction | String parsing from HTML | URL fetching |
| HTTPS Check | Simple certificate validation | HTTP client |
| Robots.txt Check | File fetch + basic parsing | URL manipulation |
| Heading Structure | DOM query | HTML parsing |
| Mobile Viewport Check | Single meta tag | HTML parsing |
| Basic Scoring Logic | Threshold comparisons | Analysis results |
| CLI Argument Parsing | Standard libraries exist | None |

### Medium Complexity (3-5 days each)
| Feature | Why Medium | Dependencies |
|---------|------------|--------------|
| Lighthouse Integration | Well-documented API but requires Puppeteer/Chrome | Chrome launcher |
| Broken Link Detection | Need to handle various status codes, timeouts | URL fetching, crawling |
| Image Analysis | Size extraction, format detection, alt text check | DOM analysis |
| Security Header Analysis | Multiple headers to check, scoring logic | HTTP analysis |
| Accessibility Checks | WCAG rules are complex; start with top issues | DOM analysis |
| HTML Report Generation | Template engine, styling, responsive design | All analysis complete |
| White-Label Branding | CSS customization, logo injection | Report generation |

### High Complexity (1-2 weeks each)
| Feature | Why High | Dependencies |
|---------|----------|--------------|
| Multi-Page Crawling | Queue management, rate limiting, cycle detection | Single-page analysis |
| Internal Linking Analysis | Graph construction, PageRank-like calculations | Crawling |
| Content Architecture Audit | Information hierarchy analysis, navigation depth | Crawling, DOM |
| Site-Wide Orphan Detection | Requires full crawl, link graph analysis | Crawling |
| Structured Data Validation | Schema.org specs are extensive; JSON-LD parsing | DOM analysis |
| Comprehensive UX Scoring | Subjective criteria; needs clear heuristics | Multiple analyses |
| JavaScript Rendering | Puppeteer/Playwright for SPAs | Significant infra |

### Very High Complexity (Weeks+, Consider Deferring)
| Feature | Why Very High | Recommendation |
|---------|---------------|----------------|
| Historical Comparison | Database, versioning, diff algorithms | Defer to v2 |
| Competitor Benchmarking | Multiple site crawls, comparison logic | Defer to v2 |
| Continuous Monitoring | Scheduling, alerting, infrastructure | Out of scope |
| AI/LLM Visibility | Integration with multiple AI APIs | Defer to v2 |

---

## MVP Recommendation

Based on this research, prioritize for MVP:

### Phase 1: Foundation
1. Single-page analysis (HTML fetching, DOM parsing)
2. Basic SEO checks (meta tags, headings, images)
3. Security basics (HTTPS, security headers)
4. CLI with URL input
5. Console output with grades

### Phase 2: Performance & Depth
1. Lighthouse integration for Performance/Core Web Vitals
2. Accessibility basics via Lighthouse
3. Mobile responsiveness checks
4. Initial A-F grading system

### Phase 3: Reports & Polish
1. HTML report generation
2. Branding/customization options
3. Actionable recommendations with code examples
4. Professional styling

### Defer to Post-MVP
- Multi-page crawling and site architecture
- Internal linking analysis
- Historical comparison
- Competitor benchmarking
- AI/LLM visibility
- JavaScript rendering support for SPAs

---

## Sources

### Primary Sources (HIGH confidence)
- [Google Lighthouse Documentation](https://developer.chrome.com/docs/lighthouse/overview/) - Performance auditing
- [Screaming Frog SEO Spider](https://www.screamingfrog.co.uk/seo-spider/) - Industry-standard crawler features
- [Semrush Site Audit](https://www.semrush.com/blog/seo-audit-tools/) - Comprehensive audit tool analysis
- [Google PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about) - Performance methodology

### Secondary Sources (MEDIUM confidence)
- [Sitebulb](https://sitebulb.com/) - Prioritization and visualization features
- [SEOptimer](https://www.seoptimer.com/) - White-label and grading system
- [HubSpot Website Grader](https://website.grader.com) - Scoring methodology (0-100)
- [W3C Accessibility Tools List](https://www.w3.org/WAI/test-evaluate/tools/list/) - WCAG compliance checking

### WebSearch Sources (verified with official docs)
- [Backlinko SEO Audit Checklist](https://backlinko.com/seo-site-audit) - Comprehensive checklist
- [VWO UX Audit Tools](https://vwo.com/blog/ux-audit-tools/) - UX analysis features
- [Beagle Security OWASP Tools](https://beaglesecurity.com/blog/article/best-owasp-security-testing-tools.html) - Security scanning
