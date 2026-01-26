# Website Analyser

## What This Is

A Node.js CLI tool that analyzes websites and generates professional, AI-powered HTML reports for client audits. Given a URL, it assesses the site across 9 categories, assigns letter grades (A-F) with actionable recommendations, and outputs a branded report ready to share with clients.

## Core Value

Deliver comprehensive, professional website audits that clients can understand and act on — grades tell the story, recommendations show the path forward.

## Project Status: COMPLETE

All core requirements delivered. Project is feature-complete with AI enhancements.

## Requirements

### Completed (v1.0)

- [x] CLI accepts URL and depth configuration (quick/deep scan)
- [x] Analyzes User Experience (navigation, usability patterns)
- [x] Analyzes SEO Optimization (meta tags, headings, structured data)
- [x] Analyzes Performance (load times, resource optimization)
- [x] Analyzes Crawlability (robots.txt, sitemap, internal linking)
- [x] Analyzes Mobile Optimization (viewport, touch targets, responsive design)
- [x] Analyzes Content Architecture (readability, hierarchy, clarity)
- [x] Analyzes Web Best Practices (HTML validity, accessibility basics)
- [x] Analyzes Security (HTTPS, headers, common vulnerabilities)
- [x] Analyzes Responsiveness (breakpoint behavior, layout stability)
- [x] Assigns A-F grades per category with clear grading criteria
- [x] Provides actionable recommendations for each issue found
- [x] Generates HTML report to output folder
- [x] Supports branding via config file (logo, colors, company name)
- [x] Core analysis runs self-contained (no external API required)
- [x] Optional Lighthouse/PageSpeed API enrichment for deeper metrics

### AI Enhancements (v1.1)

- [x] AI-powered executive summaries (Claude API)
- [x] Strategic business recommendations with impact analysis
- [x] Consultant-style narrative tone in reports
- [x] AI-powered content clarity analysis:
  - Detects vague headlines that don't explain business purpose
  - Identifies unclear value propositions
  - Analyzes CTA quality and visibility
  - Flags image-heavy pages with insufficient text
- [x] Intelligent fallback when API unavailable
- [x] Performance grading aligned with GTmetrix/Lighthouse scores

### Out of Scope (v1)

- Multi-site comparison reports — future enhancement
- Web interface — CLI only
- Automated/scheduled scans — manual runs only
- PDF export — HTML output only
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
- **Dependencies**: Core analysis works offline; Claude API optional for AI insights

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Node.js runtime | Best ecosystem for web scraping (Puppeteer) and Lighthouse integration | Validated |
| CLI interface | Simpler to build, fits professional workflow | Validated |
| A-F grading system | Clients understand letter grades intuitively | Validated |
| Config-file branding | Simple customization without template editing | Validated |
| Hybrid API approach | Works offline but can leverage Claude API for richer insights | Validated |
| Lighthouse-based performance scoring | Aligns grades with industry tools (GTmetrix) | Validated |
| AI content clarity analysis | More accurate than pattern-based detection | Validated |

---
*Last updated: 2026-01-22 — Project complete with AI enhancements*
