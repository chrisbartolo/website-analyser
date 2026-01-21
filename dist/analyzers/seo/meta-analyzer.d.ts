/**
 * Meta tag analyzer for SEO analysis.
 * Extracts and validates title, description, keywords, and robots meta tags.
 * SEO-01: Meta tag analysis
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { MetaValue } from '../../types/analysis.js';
/**
 * Result of meta tag analysis.
 */
export interface MetaAnalysisResult {
    title: MetaValue;
    description: MetaValue;
    keywords: MetaValue;
    robots: MetaValue;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze meta tags in an HTML document.
 * Extracts title, description, keywords, and robots tags.
 * Validates lengths and generates findings and recommendations.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Meta analysis result with findings and recommendations
 */
export declare function analyzeMetaTags($: CheerioAPI): MetaAnalysisResult;
//# sourceMappingURL=meta-analyzer.d.ts.map