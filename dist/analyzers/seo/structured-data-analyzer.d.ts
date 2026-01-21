/**
 * SEO-08: Structured data (JSON-LD) analyzer.
 * Extracts and validates JSON-LD structured data for rich search results.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of structured data analysis.
 */
export interface StructuredDataResult {
    /** Whether any structured data was found */
    found: boolean;
    /** Parsed JSON-LD blocks (or raw strings if parse failed) */
    jsonLdBlocks: unknown[];
    /** Schema.org @type values found across all blocks */
    types: string[];
    /** Parse errors encountered */
    parseErrors: string[];
    /** Issues discovered during analysis */
    findings: Finding[];
    /** Suggested improvements */
    recommendations: Recommendation[];
}
/**
 * Analyze structured data (JSON-LD) on the page.
 * @param $ - Cheerio instance with loaded HTML
 * @returns Structured data analysis result with findings and recommendations
 */
export declare function analyzeStructuredData($: CheerioAPI): StructuredDataResult;
//# sourceMappingURL=structured-data-analyzer.d.ts.map