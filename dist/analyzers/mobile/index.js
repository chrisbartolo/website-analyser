/**
 * Mobile analyzers module.
 * Exports all mobile optimization analyzers and their result types.
 */
import { analyzeViewport } from './viewport-analyzer.js';
import { extractMobileAudit } from './mobile-audit-analyzer.js';
// Re-export individual analyzers and types
export { analyzeViewport } from './viewport-analyzer.js';
export { extractMobileAudit } from './mobile-audit-analyzer.js';
/**
 * Run comprehensive mobile optimization analysis.
 *
 * @param $ - CheerioAPI instance loaded with HTML
 * @param rawAudits - Optional Lighthouse raw audits for mobile audit extraction
 * @returns Complete mobile analysis result
 */
export function runMobileAnalysis($, rawAudits) {
    const findings = [];
    const recommendations = [];
    // Run viewport analysis
    const viewportResult = analyzeViewport($);
    findings.push(...viewportResult.findings);
    recommendations.push(...viewportResult.recommendations);
    // Extract mobile audit data if Lighthouse audits are available
    let mobileAuditResult;
    if (rawAudits) {
        mobileAuditResult = extractMobileAudit(rawAudits);
        findings.push(...mobileAuditResult.findings);
        recommendations.push(...mobileAuditResult.recommendations);
    }
    return {
        viewport: {
            exists: viewportResult.exists,
            isMobileFriendly: viewportResult.isMobileFriendly,
            zoomEnabled: viewportResult.zoomEnabled,
            width: viewportResult.config.width,
            initialScale: viewportResult.config.initialScale,
        },
        audits: {
            tapTargets: {
                passed: mobileAuditResult?.tapTargets.passed ?? true,
                tooSmallTargets: mobileAuditResult?.tapTargets.tooSmallTargets ?? 0,
            },
            fontSize: {
                passed: mobileAuditResult?.fontSize.passed ?? true,
                legibleTextPercentage: mobileAuditResult?.fontSize.legibleTextPercentage ?? 100,
            },
            contentWidth: {
                passed: mobileAuditResult?.contentWidth.passed ?? true,
            },
        },
        findings,
        recommendations,
    };
}
//# sourceMappingURL=index.js.map