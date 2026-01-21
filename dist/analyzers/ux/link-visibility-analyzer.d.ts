/**
 * UX-02: Link visibility analyzer.
 * Analyzes link styling, discoverability, and generic text patterns.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Individual link analysis entry.
 */
export interface LinkEntry {
    /** Link text content */
    text: string;
    /** Link href attribute */
    href: string;
    /** Whether link text is generic/non-descriptive */
    hasGenericText: boolean;
    /** Whether link has title attribute */
    hasTitle: boolean;
    /** Whether link has aria-label */
    hasAriaLabel: boolean;
}
/**
 * Result of link visibility analysis.
 */
export interface LinkVisibilityAnalysisResult {
    /** Total number of links found */
    totalLinks: number;
    /** Number of links with generic/non-descriptive text */
    genericTextCount: number;
    /** Links using generic text patterns (max 10) */
    genericTextLinks: LinkEntry[];
    /** Number of empty links (no text, no aria-label) */
    emptyLinkCount: number;
    /** Number of links with title attribute */
    withTitle: number;
    /** Number of links with aria-label */
    withAriaLabel: number;
    /** Number of links that open in new window */
    newWindowLinks: number;
    /** Links that open in new window without warning */
    newWindowWithoutWarning: LinkEntry[];
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze link visibility and discoverability in an HTML document.
 * Checks for generic text, empty links, new window behavior.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Link visibility analysis result with findings and recommendations
 */
export declare function analyzeLinkVisibility($: CheerioAPI): LinkVisibilityAnalysisResult;
//# sourceMappingURL=link-visibility-analyzer.d.ts.map