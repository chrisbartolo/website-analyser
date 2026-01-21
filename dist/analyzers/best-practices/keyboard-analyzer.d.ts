/**
 * Keyboard navigation analyzer for best practices.
 * Implements BEST-03: Test keyboard navigation support.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { KeyboardNavData } from '../../types/analysis.js';
export interface KeyboardNavResult {
    keyboard: KeyboardNavData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze keyboard navigation support on the page.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param rawAudits - Lighthouse rawAudits for tabindex audit (nullable)
 * @returns Keyboard navigation analysis result
 */
export declare function analyzeKeyboardNav($: CheerioAPI, rawAudits: Record<string, unknown> | null): KeyboardNavResult;
//# sourceMappingURL=keyboard-analyzer.d.ts.map