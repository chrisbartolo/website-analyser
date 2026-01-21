/**
 * Best Practices analyzers barrel export.
 * Re-exports all best practices analysis functions and provides orchestrator.
 */
import { analyzeHtmlStructure } from './html-structure-analyzer.js';
import { extractAccessibilityAudit } from './accessibility-analyzer.js';
import { analyzeKeyboardNav } from './keyboard-analyzer.js';
import { analyzeBrokenLinks } from './broken-links-analyzer.js';
import { analyzeRedirects } from './redirect-analyzer.js';
// Re-export individual analyzers
export { analyzeHtmlStructure } from './html-structure-analyzer.js';
export { extractAccessibilityAudit } from './accessibility-analyzer.js';
export { analyzeKeyboardNav } from './keyboard-analyzer.js';
export { analyzeBrokenLinks } from './broken-links-analyzer.js';
export { analyzeRedirects } from './redirect-analyzer.js';
/**
 * Run complete best practices analysis.
 *
 * @param options - Best practices analysis options
 * @returns Complete best practices analysis result
 */
export function runBestPracticesAnalysis(options) {
    const { $, pageUrl, rawAudits, accessibilityScore, finalUrl, redirectHistory = [] } = options;
    // Run all analyzers
    const htmlResult = analyzeHtmlStructure($);
    const a11yResult = extractAccessibilityAudit(rawAudits, accessibilityScore);
    const keyboardResult = analyzeKeyboardNav($, rawAudits);
    const brokenLinksResult = analyzeBrokenLinks($, pageUrl);
    const redirectResult = analyzeRedirects(pageUrl, finalUrl, redirectHistory);
    // Aggregate findings and recommendations
    const findings = [
        ...htmlResult.findings,
        ...a11yResult.findings,
        ...keyboardResult.findings,
        ...brokenLinksResult.findings,
        ...redirectResult.findings,
    ];
    const recommendations = [
        ...htmlResult.recommendations,
        ...a11yResult.recommendations,
        ...keyboardResult.recommendations,
        ...brokenLinksResult.recommendations,
        ...redirectResult.recommendations,
    ];
    return {
        htmlStructure: htmlResult.htmlStructure,
        accessibility: a11yResult.accessibility,
        keyboard: keyboardResult.keyboard,
        brokenLinks: brokenLinksResult.brokenLinks,
        redirects: redirectResult.redirects,
        findings,
        recommendations,
    };
}
//# sourceMappingURL=index.js.map