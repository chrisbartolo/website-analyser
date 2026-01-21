/**
 * Render-blocking resources analyzer using Lighthouse audit data.
 * Implements PERF-04: Render-blocking resources detection.
 */

import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * A resource that blocks page rendering.
 */
export interface BlockingResource {
  /** URL of the blocking resource */
  url: string;
  /** Size of the resource in bytes */
  size: number;
  /** Transfer size over network in bytes */
  transferSize: number;
}

/**
 * Result of render-blocking resources analysis.
 */
export interface BlockingResourcesResult {
  /** Blocking CSS resources */
  css: BlockingResource[];
  /** Blocking JavaScript resources */
  js: BlockingResource[];
  /** Total time blocked by render-blocking resources in milliseconds */
  totalBlockingTime: number;
  /** Findings based on blocking resources analysis */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Resource type from Lighthouse audit.
 */
type ResourceType = 'Stylesheet' | 'Script' | string;

/**
 * Item from Lighthouse render-blocking-resources audit.
 */
interface RenderBlockingItem {
  url: string;
  totalBytes?: number;
  transferSize?: number;
  wastedMs?: number;
}

/**
 * Determines if a URL is a CSS resource based on common patterns.
 */
function isCssResource(url: string): boolean {
  const lowerUrl = url.toLowerCase();
  return (
    lowerUrl.endsWith('.css') ||
    lowerUrl.includes('.css?') ||
    lowerUrl.includes('/css/') ||
    lowerUrl.includes('stylesheet')
  );
}

/**
 * Determines if a URL is a JavaScript resource based on common patterns.
 */
function isJsResource(url: string): boolean {
  const lowerUrl = url.toLowerCase();
  return (
    lowerUrl.endsWith('.js') ||
    lowerUrl.includes('.js?') ||
    lowerUrl.includes('/js/') ||
    lowerUrl.includes('javascript')
  );
}

/**
 * Analyzes render-blocking resources using Lighthouse audit data.
 *
 * @param lighthouseAudits - Raw audits from Lighthouse result
 * @returns Render-blocking resources analysis result
 */
export function analyzeBlockingResources(
  lighthouseAudits: Record<string, unknown>
): BlockingResourcesResult {
  const css: BlockingResource[] = [];
  const js: BlockingResource[] = [];
  let totalBlockingTime = 0;

  // Extract render-blocking resources from Lighthouse audit
  const blockingAudit = lighthouseAudits['render-blocking-resources'] as {
    numericValue?: number;
    details?: {
      items?: RenderBlockingItem[];
    };
  } | undefined;

  if (blockingAudit?.details?.items) {
    for (const item of blockingAudit.details.items) {
      const resource: BlockingResource = {
        url: item.url,
        size: item.totalBytes || 0,
        transferSize: item.transferSize || item.totalBytes || 0,
      };

      // Categorize by type
      if (isCssResource(item.url)) {
        css.push(resource);
      } else if (isJsResource(item.url)) {
        js.push(resource);
      } else {
        // Default to JS for unknown blocking resources (most common case)
        js.push(resource);
      }

      // Accumulate wasted time
      if (item.wastedMs) {
        totalBlockingTime += item.wastedMs;
      }
    }
  }

  // Use the overall metric if individual items don't have wastedMs
  if (totalBlockingTime === 0 && blockingAudit?.numericValue) {
    totalBlockingTime = blockingAudit.numericValue;
  }

  // Generate findings
  const findings: Finding[] = [];
  const totalBlocking = css.length + js.length;

  if (css.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'PERF_BLOCKING_CSS',
      message: `Found ${css.length} render-blocking CSS resource${css.length > 1 ? 's' : ''}`,
      details: css.map(r => r.url).join('\n'),
    });
  }

  if (js.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'PERF_BLOCKING_JS',
      message: `Found ${js.length} render-blocking JavaScript resource${js.length > 1 ? 's' : ''}`,
      details: js.map(r => r.url).join('\n'),
    });
  }

  if (totalBlockingTime > 500) {
    findings.push({
      severity: 'warning',
      code: 'PERF_HIGH_BLOCKING_TIME',
      message: `Render-blocking resources delay page load by ${Math.round(totalBlockingTime)}ms`,
      details: 'Consider deferring or inlining critical resources.',
    });
  }

  // Generate recommendations
  const recommendations: Recommendation[] = [];

  if (css.length > 0) {
    recommendations.push({
      priority: totalBlockingTime > 500 ? 'high' : 'medium',
      code: 'PERF_DEFER_CSS',
      message: 'Defer non-critical CSS to prevent render blocking',
      codeExample: `<!-- Inline critical CSS -->
<style>
  /* Critical above-the-fold styles */
  .header { ... }
</style>

<!-- Load non-critical CSS asynchronously -->
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="styles.css"></noscript>`,
    });
  }

  if (js.length > 0) {
    recommendations.push({
      priority: totalBlockingTime > 500 ? 'high' : 'medium',
      code: 'PERF_ASYNC_JS',
      message: 'Async load non-critical JavaScript',
      codeExample: `<!-- Defer non-critical scripts -->
<script defer src="analytics.js"></script>

<!-- Or use async for independent scripts -->
<script async src="widget.js"></script>

<!-- For modules -->
<script type="module" src="app.js"></script>`,
    });
  }

  return {
    css,
    js,
    totalBlockingTime,
    findings,
    recommendations,
  };
}
