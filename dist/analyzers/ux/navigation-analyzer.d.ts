/**
 * UX-01: Navigation structure analyzer.
 * Analyzes navigation elements, aria labels, and link structure for usability.
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Individual navigation element found on the page.
 */
export interface NavigationElement {
    /** Type of navigation (nav, header nav, footer nav, etc.) */
    type: string;
    /** Aria label if present */
    ariaLabel: string | null;
    /** Number of links within this navigation */
    linkCount: number;
    /** Whether navigation has proper aria-label */
    hasAriaLabel: boolean;
}
/**
 * Result of navigation structure analysis.
 */
export interface NavigationAnalysisResult {
    /** Total number of nav elements found */
    navCount: number;
    /** Navigation elements with details */
    navigations: NavigationElement[];
    /** Total navigation links across all nav elements */
    totalNavLinks: number;
    /** Number of nav elements with aria-label */
    withAriaLabel: number;
    /** Number of nav elements without aria-label */
    withoutAriaLabel: number;
    /** Whether the page has a main navigation */
    hasMainNav: boolean;
    /** Whether skip-to-content link exists */
    hasSkipLink: boolean;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze navigation structure in an HTML document.
 * Checks for nav elements, aria labels, and navigation links.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Navigation analysis result with findings and recommendations
 */
export declare function analyzeNavigation($: CheerioAPI): NavigationAnalysisResult;
//# sourceMappingURL=navigation-analyzer.d.ts.map