/**
 * Lighthouse runner for Core Web Vitals and load metrics.
 * Implements PERF-01 (Core Web Vitals) and PERF-02 (Load Metrics).
 */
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
 * Runs a Lighthouse audit on the given URL using the provided browser.
 *
 * @param browser - Puppeteer browser instance
 * @param url - URL to audit
 * @returns Lighthouse audit results or null if audit fails
 */
export declare function runLighthouseAudit(browser: Browser, url: string): Promise<LighthouseResult | null>;
//# sourceMappingURL=lighthouse-runner.d.ts.map