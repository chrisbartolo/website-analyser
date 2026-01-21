/**
 * Open Graph and Twitter Card analyzer for SEO analysis.
 * Extracts and validates social sharing metadata.
 * SEO-02: Open Graph and Twitter Card analysis
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { OpenGraphData, TwitterCardData } from '../../types/analysis.js';
/**
 * Result of Open Graph and Twitter Card analysis.
 */
export interface OpenGraphResult {
    og: OpenGraphData;
    twitter: TwitterCardData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze Open Graph and Twitter Card tags in an HTML document.
 * Extracts social sharing metadata and generates findings and recommendations.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Open Graph analysis result with findings and recommendations
 */
export declare function analyzeOpenGraph($: CheerioAPI): OpenGraphResult;
//# sourceMappingURL=og-analyzer.d.ts.map