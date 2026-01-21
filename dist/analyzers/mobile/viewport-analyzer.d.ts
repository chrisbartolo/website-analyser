/**
 * Viewport meta tag analyzer.
 * Implements MOB-01: Viewport meta tag presence and configuration analysis.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Viewport configuration data.
 */
export interface ViewportConfig {
    /** Raw content attribute value */
    content: string | null;
    /** Parsed width value */
    width: string | null;
    /** Parsed initial-scale value */
    initialScale: number | null;
    /** Parsed maximum-scale value */
    maximumScale: number | null;
    /** Parsed minimum-scale value */
    minimumScale: number | null;
    /** Parsed user-scalable value */
    userScalable: boolean | null;
}
/**
 * Result of viewport meta tag analysis.
 */
export interface ViewportAnalysisResult {
    /** Whether viewport meta tag exists */
    exists: boolean;
    /** Parsed viewport configuration */
    config: ViewportConfig;
    /** Whether configuration is mobile-friendly */
    isMobileFriendly: boolean;
    /** Whether zooming is enabled */
    zoomEnabled: boolean;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze viewport meta tag presence and configuration.
 *
 * @param $ - CheerioAPI instance loaded with HTML
 * @returns Viewport analysis result
 */
export declare function analyzeViewport($: CheerioAPI): ViewportAnalysisResult;
//# sourceMappingURL=viewport-analyzer.d.ts.map