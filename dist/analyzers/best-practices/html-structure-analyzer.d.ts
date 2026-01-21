/**
 * HTML structure analyzer for best practices.
 * Implements BEST-01: Validate HTML structure (doctype, deprecated tags).
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { HtmlStructureData } from '../../types/analysis.js';
export interface HtmlStructureResult {
    htmlStructure: HtmlStructureData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze HTML structure for best practices compliance.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns HTML structure analysis result
 */
export declare function analyzeHtmlStructure($: CheerioAPI): HtmlStructureResult;
//# sourceMappingURL=html-structure-analyzer.d.ts.map