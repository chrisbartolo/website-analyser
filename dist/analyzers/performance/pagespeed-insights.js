/**
 * PageSpeed Insights API integration for real user metrics.
 * Implements PERF-05: Optional PageSpeed Insights API enrichment.
 */
/**
 * Extracts a field metric from API response.
 */
function extractMetric(metrics, key) {
    if (!metrics?.[key]) {
        return null;
    }
    const metric = metrics[key];
    return {
        percentile: metric.percentile ?? 0,
        distributions: metric.distributions,
        category: metric.category || 'SLOW',
    };
}
/**
 * Fetches PageSpeed Insights data for a URL.
 *
 * @param url - URL to analyze
 * @param apiKey - Optional Google API key (works without, but rate limited)
 * @returns PageSpeed Insights result or null if request fails
 */
export async function fetchPageSpeedInsights(url, apiKey) {
    try {
        // Build API URL
        const apiUrl = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
        apiUrl.searchParams.set('url', url);
        apiUrl.searchParams.set('strategy', 'mobile');
        if (apiKey) {
            apiUrl.searchParams.set('key', apiKey);
        }
        // Fetch data from API
        const response = await fetch(apiUrl.toString());
        if (!response.ok) {
            // Silent failure - this is optional enrichment
            return null;
        }
        const data = await response.json();
        // Extract field data (real user metrics)
        let fieldData = null;
        if (data.loadingExperience?.metrics) {
            const metrics = data.loadingExperience.metrics;
            fieldData = {
                lcp: extractMetric(metrics, 'LARGEST_CONTENTFUL_PAINT_MS'),
                fid: extractMetric(metrics, 'FIRST_INPUT_DELAY_MS'),
                cls: extractMetric(metrics, 'CUMULATIVE_LAYOUT_SHIFT_SCORE'),
                inp: extractMetric(metrics, 'INTERACTION_TO_NEXT_PAINT'),
                ttfb: extractMetric(metrics, 'EXPERIMENTAL_TIME_TO_FIRST_BYTE'),
            };
        }
        // Extract origin-level summary
        let originSummary = null;
        if (data.originLoadingExperience?.metrics) {
            const metrics = data.originLoadingExperience.metrics;
            originSummary = {
                lcp: extractMetric(metrics, 'LARGEST_CONTENTFUL_PAINT_MS'),
                cls: extractMetric(metrics, 'CUMULATIVE_LAYOUT_SHIFT_SCORE'),
                inp: extractMetric(metrics, 'INTERACTION_TO_NEXT_PAINT'),
            };
        }
        // Extract loading experience category
        const loadingExperience = data.loadingExperience?.overall_category || null;
        // Generate findings based on field data
        const findings = [];
        if (loadingExperience === 'SLOW') {
            findings.push({
                severity: 'error',
                code: 'PERF_FIELD_DATA_SLOW',
                message: 'Real users experience slow loading on this page',
                details: 'Chrome UX Report data indicates poor performance for actual visitors.',
            });
        }
        else if (loadingExperience === 'AVERAGE') {
            findings.push({
                severity: 'warning',
                code: 'PERF_FIELD_DATA_AVERAGE',
                message: 'Real users experience average loading performance',
                details: 'Chrome UX Report data indicates room for improvement.',
            });
        }
        // Check individual Core Web Vitals from field data
        if (fieldData?.lcp?.category === 'SLOW') {
            findings.push({
                severity: 'warning',
                code: 'PERF_FIELD_LCP_SLOW',
                message: `Real-world LCP is slow (P75: ${fieldData.lcp.percentile}ms)`,
                details: 'Actual users experience slow largest contentful paint.',
            });
        }
        if (fieldData?.inp?.category === 'SLOW') {
            findings.push({
                severity: 'warning',
                code: 'PERF_FIELD_INP_SLOW',
                message: `Real-world INP is slow (P75: ${fieldData.inp.percentile}ms)`,
                details: 'Actual users experience slow interaction response times.',
            });
        }
        if (fieldData?.cls?.category === 'SLOW') {
            findings.push({
                severity: 'warning',
                code: 'PERF_FIELD_CLS_SLOW',
                message: `Real-world CLS is poor (P75: ${(fieldData.cls.percentile / 100).toFixed(2)})`,
                details: 'Actual users experience layout instability.',
            });
        }
        return {
            fieldData,
            originSummary,
            loadingExperience,
            findings,
        };
    }
    catch {
        // Silent failure - this is optional enrichment
        return null;
    }
}
//# sourceMappingURL=pagespeed-insights.js.map