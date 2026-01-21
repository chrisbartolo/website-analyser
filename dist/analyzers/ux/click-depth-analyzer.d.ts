/**
 * Click depth analyzer for user experience.
 * Implements UX-03: Measure click depth (pages reachable from current page).
 *
 * Note: This analyzer has limited=true because it only analyzes a single page.
 * True click depth analysis requires crawling the entire site.
 * We count internal vs external links as a proxy for navigation depth.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { ClickDepthData } from '../../types/analysis.js';
export interface ClickDepthResult {
    clickDepth: ClickDepthData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze click depth (internal links reachable from current page).
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param pageUrl - The URL of the page being analyzed
 * @returns Click depth analysis result
 */
export declare function analyzeClickDepth($: CheerioAPI, pageUrl: string): ClickDepthResult;
//# sourceMappingURL=click-depth-analyzer.d.ts.map