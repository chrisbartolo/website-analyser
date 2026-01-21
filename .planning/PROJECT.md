# Website Analyser

## What This Is

A Node.js CLI tool that analyzes websites and generates professional HTML reports for client audits. Given a URL, it assesses the site across 9 categories, assigns letter grades (A-F) with actionable recommendations, and outputs a branded report ready to share with clients.

## Core Value

Deliver comprehensive, professional website audits that clients can understand and act on — grades tell the story, recommendations show the path forward.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] CLI accepts URL and depth configuration (quick/deep scan)
- [ ] Analyzes User Experience (navigation, usability patterns)
- [ ] Analyzes SEO Optimization (meta tags, headings, structured data)
- [ ] Analyzes Performance (load times, resource optimization)
- [ ] Analyzes Crawlability (robots.txt, sitemap, internal linking)
- [ ] Analyzes Mobile Optimization (viewport, touch targets, responsive design)
- [ ] Analyzes Content Architecture (readability, hierarchy, clarity)
- [ ] Analyzes Web Best Practices (HTML validity, accessibility basics)
- [ ] Analyzes Security (HTTPS, headers, common vulnerabilities)
- [ ] Analyzes Responsiveness (breakpoint behavior, layout stability)
- [ ] Assigns A-F grades per category with clear grading criteria
- [ ] Provides actionable recommendations for each issue found
- [ ] Generates HTML report to output folder
- [ ] Supports branding via config file (logo, colors, company name)
- [ ] Core analysis runs self-contained (no external API required)
- [ ] Optional Lighthouse/PageSpeed API enrichment for deeper metrics

### Out of Scope

- Multi-site comparison reports — future enhancement after v1
- Web interface — CLI only for v1
- Automated/scheduled scans — manual runs only
- PDF export — HTML output only for v1
- Historical tracking/trends — single point-in-time analysis

## Context

- **Use case**: Professional client audits delivered as a service
- **Workflow**: Run CLI → scan completes → open HTML report → share with client
- **Report audience**: Clients who may not be technical — grades and plain-language recommendations are essential
- **Branding requirement**: Reports need to look professional with user's company branding (logo, colors, name via config)

## Constraints

- **Runtime**: Node.js — chosen for ecosystem fit (Puppeteer, Lighthouse integration)
- **Interface**: CLI tool — no web UI for v1
- **Output**: HTML report files in configurable output directory
- **Dependencies**: Core analysis must work offline; external APIs are optional enrichment only

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Node.js runtime | Best ecosystem for web scraping (Puppeteer) and Lighthouse integration | — Pending |
| CLI interface | Simpler to build, fits professional workflow | — Pending |
| A-F grading system | Clients understand letter grades intuitively | — Pending |
| Config-file branding | Simple customization without template editing | — Pending |
| Hybrid API approach | Works offline but can leverage external APIs for richer data | — Pending |

---
*Last updated: 2025-01-21 after initialization*
