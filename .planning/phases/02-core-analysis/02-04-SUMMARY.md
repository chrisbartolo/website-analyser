---
phase: 02-core-analysis
plan: 04
subsystem: performance
tags: [lighthouse, core-web-vitals, performance, pagespeed]

# Dependency graph
requires:
  - 02-01 # Shared types (Finding, Recommendation interfaces)
provides:
  - PERF-01 # Core Web Vitals (LCP, CLS, TBT)
  - PERF-02 # Load metrics (FCP, TTFB, Speed Index, TTI)
  - PERF-03 # Image optimization analysis
  - PERF-04 # Render-blocking resources detection
  - PERF-05 # PageSpeed Insights API enrichment
affects:
  - 02-06 # Report generation (will use performance results)
  - 03-xx # Integration phase (orchestrating analyzers)

# Tech tracking
tech-stack:
  added:
    - lighthouse v13.0.1 (already in package.json)
  patterns:
    - Lighthouse browser integration via wsEndpoint port extraction
    - Lighthouse audit extraction for secondary analyzers
    - Optional API enrichment with graceful failure

# File tracking
key-files:
  created:
    - src/analyzers/performance/lighthouse-runner.ts
    - src/analyzers/performance/image-optimizer.ts
    - src/analyzers/performance/blocking-resources.ts
    - src/analyzers/performance/pagespeed-insights.ts
    - src/analyzers/performance/index.ts

# Decisions
decisions:
  - id: perf-lighthouse-integration
    choice: Use browser wsEndpoint port for Lighthouse
    reason: Lighthouse requires raw Chrome DevTools Protocol port, not WebSocket URL

# Metrics
metrics:
  duration: 3 min
  completed: 2026-01-21
---

# Phase 02 Plan 04: Performance Analyzers Summary

**One-liner:** Lighthouse-based Core Web Vitals and load metrics with image optimization, blocking resources detection, and optional PageSpeed Insights CrUX enrichment.

## What Was Built

### Task 1: Lighthouse Runner (PERF-01/02)
Created `src/analyzers/performance/lighthouse-runner.ts`:
- `runLighthouseAudit(browser, url)` - Runs Lighthouse with Puppeteer browser
- Extracts Core Web Vitals: LCP, CLS, TBT (proxy for INP)
- Extracts load metrics: FCP, TTFB, Speed Index, TTI
- Extracts category scores: performance, SEO, accessibility, best-practices
- Generates findings based on Google's threshold guidelines
- Generates actionable recommendations with code examples

Key implementation detail:
```typescript
// Extract port from browser WebSocket endpoint for Lighthouse
const wsEndpoint = browser.wsEndpoint();
const port = parseInt(new URL(wsEndpoint).port, 10);
```

### Task 2: Image & Blocking Resources (PERF-03/04)
Created `src/analyzers/performance/image-optimizer.ts`:
- `analyzeImageOptimization(lighthouseAudits)` - Extracts from Lighthouse audit data
- Detects oversized images, unoptimized images, legacy formats
- Counts modern vs legacy format usage
- Recommends WebP/AVIF conversion and responsive images

Created `src/analyzers/performance/blocking-resources.ts`:
- `analyzeBlockingResources(lighthouseAudits)` - Extracts from Lighthouse audit data
- Categorizes CSS vs JS blocking resources
- Tracks total blocking time
- Recommends async/defer loading patterns

### Task 3: PageSpeed Insights API (PERF-05)
Created `src/analyzers/performance/pagespeed-insights.ts`:
- `fetchPageSpeedInsights(url, apiKey?)` - Fetches CrUX real user data
- Works without API key (rate limited) or with API key
- Extracts field data: LCP, FID, CLS, INP, TTFB from Chrome UX Report
- Extracts origin-level summary data
- Returns null gracefully on failure (optional enrichment)

Created `src/analyzers/performance/index.ts`:
- Barrel export for all performance analyzers
- Re-exports all functions and types

## Verification Results

All must_have truths verified:
- [x] Lighthouse runs and returns Core Web Vitals (LCP, CLS, TBT)
- [x] Load metrics are captured (FCP, TTFB, Speed Index, TTI)
- [x] Image optimization issues detected via Lighthouse audits
- [x] Render-blocking resources identified via Lighthouse audits
- [x] PageSpeed Insights enrichment works when API key provided

All artifacts created with required exports:
- [x] lighthouse-runner.ts: runLighthouseAudit, LighthouseResult
- [x] image-optimizer.ts: analyzeImageOptimization, ImageOptimizationResult
- [x] blocking-resources.ts: analyzeBlockingResources, BlockingResourcesResult
- [x] pagespeed-insights.ts: fetchPageSpeedInsights, PageSpeedInsightsResult

TypeScript compilation: No errors in performance analyzer files

## Commits

| Task | Commit | Description |
|------|--------|-------------|
| 1 | 0ca188c | feat(02-04): implement Lighthouse runner for Core Web Vitals |
| 2 | aeb1896 | feat(02-04): implement image optimization and blocking resources analyzers |
| 3 | 5ec262b | feat(02-04): implement PageSpeed Insights API and performance index |

## Deviations from Plan

None - plan executed exactly as written.

## API Surface

```typescript
// Lighthouse runner
runLighthouseAudit(browser: Browser, url: string): Promise<LighthouseResult | null>

// Image optimization (uses Lighthouse data)
analyzeImageOptimization(lighthouseAudits: Record<string, unknown>): ImageOptimizationResult

// Blocking resources (uses Lighthouse data)
analyzeBlockingResources(lighthouseAudits: Record<string, unknown>): BlockingResourcesResult

// PageSpeed Insights (optional enrichment)
fetchPageSpeedInsights(url: string, apiKey?: string): Promise<PageSpeedInsightsResult | null>
```

## Next Phase Readiness

Ready for:
- Integration with main analyzer orchestrator
- Report generation using performance data
- CLI integration for API key option

No blockers identified.
