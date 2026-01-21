/**
 * PageSpeed Insights API integration for real user metrics.
 * Implements PERF-05: Optional PageSpeed Insights API enrichment.
 */
import type { Finding } from '../../types/findings.js';
/**
 * Loading experience category.
 */
export type LoadingExperience = 'FAST' | 'AVERAGE' | 'SLOW' | null;
/**
 * Field metric data from Chrome UX Report.
 */
export interface FieldMetric {
    /** P75 value in milliseconds (or unitless for CLS) */
    percentile: number;
    /** Distribution of values */
    distributions?: Array<{
        min: number;
        max: number;
        proportion: number;
    }>;
    /** Category based on thresholds */
    category: 'FAST' | 'AVERAGE' | 'SLOW';
}
/**
 * Field data from real users (Chrome UX Report).
 */
export interface FieldData {
    /** Largest Contentful Paint */
    lcp: FieldMetric | null;
    /** First Input Delay (legacy metric) */
    fid: FieldMetric | null;
    /** Cumulative Layout Shift */
    cls: FieldMetric | null;
    /** Interaction to Next Paint */
    inp: FieldMetric | null;
    /** Time to First Byte */
    ttfb: FieldMetric | null;
}
/**
 * Origin-level field data summary.
 */
export interface OriginSummary {
    /** Largest Contentful Paint */
    lcp: FieldMetric | null;
    /** Cumulative Layout Shift */
    cls: FieldMetric | null;
    /** Interaction to Next Paint */
    inp: FieldMetric | null;
}
/**
 * Result from PageSpeed Insights API.
 */
export interface PageSpeedInsightsResult {
    /** Field data from real users (CrUX data) */
    fieldData: FieldData | null;
    /** Origin-level summary data */
    originSummary: OriginSummary | null;
    /** Overall loading experience category */
    loadingExperience: LoadingExperience;
    /** Findings based on field data analysis */
    findings: Finding[];
}
/**
 * Fetches PageSpeed Insights data for a URL.
 *
 * @param url - URL to analyze
 * @param apiKey - Optional Google API key (works without, but rate limited)
 * @returns PageSpeed Insights result or null if request fails
 */
export declare function fetchPageSpeedInsights(url: string, apiKey?: string): Promise<PageSpeedInsightsResult | null>;
//# sourceMappingURL=pagespeed-insights.d.ts.map