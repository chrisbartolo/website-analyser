/**
 * Breakpoint analyzer for responsive design testing.
 * Tests layout at mobile (375px), tablet (768px), and desktop (1024px) viewports
 * to detect horizontal overflow and responsive design issues.
 * RESP-01: Breakpoint testing
 */
import type { Page } from 'puppeteer';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Standard breakpoint configurations.
 */
export declare const BREAKPOINTS: {
    readonly mobile: {
        readonly width: 375;
        readonly height: 667;
        readonly label: "Mobile";
    };
    readonly tablet: {
        readonly width: 768;
        readonly height: 1024;
        readonly label: "Tablet";
    };
    readonly desktop: {
        readonly width: 1024;
        readonly height: 768;
        readonly label: "Desktop";
    };
};
/**
 * Result for a single breakpoint test.
 */
export interface BreakpointTestResult {
    /** Breakpoint name (mobile, tablet, desktop) */
    breakpoint: keyof typeof BREAKPOINTS;
    /** Viewport width in pixels */
    width: number;
    /** Viewport height in pixels */
    height: number;
    /** Whether horizontal overflow was detected */
    hasHorizontalOverflow: boolean;
    /** Document scroll width if overflow detected */
    scrollWidth?: number;
    /** Viewport width for comparison */
    viewportWidth?: number;
}
/**
 * Complete breakpoint analysis result.
 */
export interface BreakpointAnalysisResult {
    /** Results for each tested breakpoint */
    breakpoints: BreakpointTestResult[];
    /** Number of breakpoints with overflow issues */
    overflowCount: number;
    /** Whether site is responsive (no overflow at any breakpoint) */
    isResponsive: boolean;
    /** Analysis findings */
    findings: Finding[];
    /** Recommendations for improvement */
    recommendations: Recommendation[];
}
/**
 * Analyze breakpoints by testing layout at standard responsive widths.
 * Tests mobile (375px), tablet (768px), and desktop (1024px) viewports
 * and detects horizontal overflow issues.
 *
 * @param page - Puppeteer page instance (should already have the page loaded)
 * @returns Breakpoint analysis result with findings and recommendations
 */
export declare function analyzeBreakpoints(page: Page): Promise<BreakpointAnalysisResult>;
//# sourceMappingURL=breakpoint-analyzer.d.ts.map