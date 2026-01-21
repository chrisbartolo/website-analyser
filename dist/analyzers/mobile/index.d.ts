/**
 * Mobile analyzers module.
 * Exports all mobile optimization analyzers and their result types.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
export { analyzeViewport } from './viewport-analyzer.js';
export type { ViewportAnalysisResult, ViewportConfig } from './viewport-analyzer.js';
export { extractMobileAudit } from './mobile-audit-analyzer.js';
export type { MobileAuditResult, TapTargetData, FontSizeData, ContentWidthData, MetaViewportAuditData, } from './mobile-audit-analyzer.js';
/**
 * Complete mobile analysis result.
 */
export interface MobileAnalysisResult {
    /** Viewport meta tag analysis */
    viewport: {
        exists: boolean;
        isMobileFriendly: boolean;
        zoomEnabled: boolean;
        width: string | null;
        initialScale: number | null;
    };
    /** Mobile audit results from Lighthouse */
    audits: {
        tapTargets: {
            passed: boolean;
            tooSmallTargets: number;
        };
        fontSize: {
            passed: boolean;
            legibleTextPercentage: number;
        };
        contentWidth: {
            passed: boolean;
        };
    };
    /** Aggregated findings */
    findings: Finding[];
    /** Aggregated recommendations */
    recommendations: Recommendation[];
}
/**
 * Run comprehensive mobile optimization analysis.
 *
 * @param $ - CheerioAPI instance loaded with HTML
 * @param rawAudits - Optional Lighthouse raw audits for mobile audit extraction
 * @returns Complete mobile analysis result
 */
export declare function runMobileAnalysis($: CheerioAPI, rawAudits?: Record<string, unknown>): MobileAnalysisResult;
//# sourceMappingURL=index.d.ts.map