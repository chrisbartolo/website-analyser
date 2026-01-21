/**
 * Lighthouse runner for Core Web Vitals and load metrics.
 * Implements PERF-01 (Core Web Vitals) and PERF-02 (Load Metrics).
 */

import lighthouse from 'lighthouse';
import type { Browser } from 'puppeteer';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result from running a Lighthouse audit.
 */
export interface LighthouseResult {
  /** Lighthouse category scores (0-100) */
  scores: {
    performance: number;
    seo: number;
    accessibility: number;
    bestPractices: number;
  };
  /** Core Web Vitals metrics */
  coreWebVitals: {
    /** Largest Contentful Paint in milliseconds */
    lcp: number | null;
    /** Cumulative Layout Shift (unitless) */
    cls: number | null;
    /** Total Blocking Time in milliseconds (proxy for INP) */
    tbt: number | null;
  };
  /** Page load timing metrics */
  loadMetrics: {
    /** First Contentful Paint in milliseconds */
    fcp: number | null;
    /** Time to First Byte in milliseconds */
    ttfb: number | null;
    /** Speed Index in milliseconds */
    speedIndex: number | null;
    /** Time to Interactive in milliseconds */
    tti: number | null;
  };
  /** Raw Lighthouse audits for extracting additional data */
  rawAudits: Record<string, unknown>;
  /** Findings based on metric analysis */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Core Web Vitals thresholds based on Google's guidelines.
 */
const THRESHOLDS = {
  lcp: { good: 2500, needsImprovement: 4000 },
  cls: { good: 0.1, needsImprovement: 0.25 },
  tbt: { good: 200, needsImprovement: 600 },
  fcp: { good: 1800, needsImprovement: 3000 },
  ttfb: { good: 800, needsImprovement: 1800 },
  speedIndex: { good: 3400, needsImprovement: 5800 },
  tti: { good: 3800, needsImprovement: 7300 },
};

/**
 * Generates findings based on Core Web Vitals thresholds.
 */
function generateFindings(
  coreWebVitals: LighthouseResult['coreWebVitals'],
  loadMetrics: LighthouseResult['loadMetrics']
): Finding[] {
  const findings: Finding[] = [];

  // LCP assessment
  if (coreWebVitals.lcp !== null) {
    if (coreWebVitals.lcp >= THRESHOLDS.lcp.needsImprovement) {
      findings.push({
        severity: 'error',
        code: 'PERF_LCP_POOR',
        message: `Poor Largest Contentful Paint: ${Math.round(coreWebVitals.lcp)}ms (should be < 2500ms)`,
        details: 'LCP measures loading performance. Optimize images, use CDN, and reduce server response time.',
      });
    } else if (coreWebVitals.lcp >= THRESHOLDS.lcp.good) {
      findings.push({
        severity: 'warning',
        code: 'PERF_LCP_NEEDS_IMPROVEMENT',
        message: `LCP needs improvement: ${Math.round(coreWebVitals.lcp)}ms (should be < 2500ms)`,
        details: 'Consider optimizing the largest content element on your page.',
      });
    }
  }

  // CLS assessment
  if (coreWebVitals.cls !== null) {
    if (coreWebVitals.cls >= THRESHOLDS.cls.needsImprovement) {
      findings.push({
        severity: 'error',
        code: 'PERF_CLS_POOR',
        message: `Poor Cumulative Layout Shift: ${coreWebVitals.cls.toFixed(3)} (should be < 0.1)`,
        details: 'CLS measures visual stability. Add size attributes to images and avoid inserting content above existing content.',
      });
    } else if (coreWebVitals.cls >= THRESHOLDS.cls.good) {
      findings.push({
        severity: 'warning',
        code: 'PERF_CLS_NEEDS_IMPROVEMENT',
        message: `CLS needs improvement: ${coreWebVitals.cls.toFixed(3)} (should be < 0.1)`,
        details: 'Review layout shifts caused by ads, images, or dynamic content.',
      });
    }
  }

  // TBT assessment (proxy for INP)
  if (coreWebVitals.tbt !== null) {
    if (coreWebVitals.tbt >= THRESHOLDS.tbt.needsImprovement) {
      findings.push({
        severity: 'error',
        code: 'PERF_TBT_POOR',
        message: `Poor Total Blocking Time: ${Math.round(coreWebVitals.tbt)}ms (should be < 200ms)`,
        details: 'TBT measures interactivity. Break up long tasks, optimize JavaScript execution, and reduce third-party impact.',
      });
    } else if (coreWebVitals.tbt >= THRESHOLDS.tbt.good) {
      findings.push({
        severity: 'warning',
        code: 'PERF_TBT_NEEDS_IMPROVEMENT',
        message: `TBT needs improvement: ${Math.round(coreWebVitals.tbt)}ms (should be < 200ms)`,
        details: 'Consider code splitting and deferring non-critical JavaScript.',
      });
    }
  }

  // FCP assessment
  if (loadMetrics.fcp !== null && loadMetrics.fcp >= THRESHOLDS.fcp.needsImprovement) {
    findings.push({
      severity: 'warning',
      code: 'PERF_FCP_SLOW',
      message: `Slow First Contentful Paint: ${Math.round(loadMetrics.fcp)}ms (should be < 1800ms)`,
      details: 'Optimize critical rendering path and reduce server response time.',
    });
  }

  // TTFB assessment
  if (loadMetrics.ttfb !== null && loadMetrics.ttfb >= THRESHOLDS.ttfb.needsImprovement) {
    findings.push({
      severity: 'warning',
      code: 'PERF_TTFB_SLOW',
      message: `Slow Time to First Byte: ${Math.round(loadMetrics.ttfb)}ms (should be < 800ms)`,
      details: 'Server response time is high. Consider using a CDN, optimizing server-side code, or upgrading hosting.',
    });
  }

  return findings;
}

/**
 * Generates recommendations based on Core Web Vitals performance.
 */
function generateRecommendations(
  coreWebVitals: LighthouseResult['coreWebVitals'],
  loadMetrics: LighthouseResult['loadMetrics']
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // LCP recommendations
  if (coreWebVitals.lcp !== null && coreWebVitals.lcp >= THRESHOLDS.lcp.good) {
    recommendations.push({
      priority: coreWebVitals.lcp >= THRESHOLDS.lcp.needsImprovement ? 'high' : 'medium',
      code: 'PERF_OPTIMIZE_LCP',
      message: 'Optimize Largest Contentful Paint',
      codeExample: `<!-- Preload critical resources -->
<link rel="preload" as="image" href="hero.webp">

<!-- Use responsive images -->
<img srcset="hero-400w.webp 400w, hero-800w.webp 800w"
     sizes="(max-width: 600px) 400px, 800px"
     src="hero-800w.webp" alt="Hero">`,
    });
  }

  // CLS recommendations
  if (coreWebVitals.cls !== null && coreWebVitals.cls >= THRESHOLDS.cls.good) {
    recommendations.push({
      priority: coreWebVitals.cls >= THRESHOLDS.cls.needsImprovement ? 'high' : 'medium',
      code: 'PERF_REDUCE_CLS',
      message: 'Reduce Cumulative Layout Shift',
      codeExample: `<!-- Always set width and height on images -->
<img width="800" height="600" src="image.webp" alt="...">

<!-- Reserve space for dynamic content -->
.ad-container { min-height: 250px; }`,
    });
  }

  // TBT recommendations
  if (coreWebVitals.tbt !== null && coreWebVitals.tbt >= THRESHOLDS.tbt.good) {
    recommendations.push({
      priority: coreWebVitals.tbt >= THRESHOLDS.tbt.needsImprovement ? 'high' : 'medium',
      code: 'PERF_REDUCE_TBT',
      message: 'Reduce Total Blocking Time',
      codeExample: `<!-- Defer non-critical JavaScript -->
<script defer src="analytics.js"></script>

<!-- Break up long tasks -->
requestIdleCallback(() => {
  // Non-critical work
});`,
    });
  }

  // TTFB recommendations
  if (loadMetrics.ttfb !== null && loadMetrics.ttfb >= THRESHOLDS.ttfb.good) {
    recommendations.push({
      priority: loadMetrics.ttfb >= THRESHOLDS.ttfb.needsImprovement ? 'high' : 'medium',
      code: 'PERF_REDUCE_TTFB',
      message: 'Reduce server response time (TTFB)',
      codeExample: `# Consider:
- Using a CDN for static assets
- Implementing server-side caching
- Optimizing database queries
- Upgrading to faster hosting`,
    });
  }

  return recommendations;
}

/**
 * Runs a Lighthouse audit on the given URL using the provided browser.
 *
 * @param browser - Puppeteer browser instance
 * @param url - URL to audit
 * @returns Lighthouse audit results or null if audit fails
 */
export async function runLighthouseAudit(
  browser: Browser,
  url: string
): Promise<LighthouseResult | null> {
  try {
    // Extract port from browser WebSocket endpoint
    const wsEndpoint = browser.wsEndpoint();
    const port = parseInt(new URL(wsEndpoint).port, 10);

    // Run Lighthouse audit
    const result = await lighthouse(url, {
      port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance', 'seo', 'accessibility', 'best-practices'],
    });

    if (!result || !result.lhr) {
      return null;
    }

    const { lhr } = result;
    const { categories, audits } = lhr;

    // Extract category scores (convert 0-1 to 0-100)
    const scores = {
      performance: Math.round((categories.performance?.score ?? 0) * 100),
      seo: Math.round((categories.seo?.score ?? 0) * 100),
      accessibility: Math.round((categories.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round((categories['best-practices']?.score ?? 0) * 100),
    };

    // Extract Core Web Vitals
    const coreWebVitals = {
      lcp: audits['largest-contentful-paint']?.numericValue ?? null,
      cls: audits['cumulative-layout-shift']?.numericValue ?? null,
      tbt: audits['total-blocking-time']?.numericValue ?? null,
    };

    // Extract load metrics
    const loadMetrics = {
      fcp: audits['first-contentful-paint']?.numericValue ?? null,
      ttfb: audits['server-response-time']?.numericValue ?? null,
      speedIndex: audits['speed-index']?.numericValue ?? null,
      tti: audits['interactive']?.numericValue ?? null,
    };

    // Generate findings and recommendations based on metrics
    const findings = generateFindings(coreWebVitals, loadMetrics);
    const recommendations = generateRecommendations(coreWebVitals, loadMetrics);

    return {
      scores,
      coreWebVitals,
      loadMetrics,
      rawAudits: audits as Record<string, unknown>,
      findings,
      recommendations,
    };
  } catch (error) {
    // Return null on failure - don't crash the entire scan
    console.error('Lighthouse audit failed:', error instanceof Error ? error.message : error);
    return null;
  }
}
