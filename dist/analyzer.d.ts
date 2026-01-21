/**
 * Main analysis orchestrator.
 * Coordinates all 9 analyzer categories: SEO, Performance, Security,
 * Mobile, UX, Content, Best Practices, Responsiveness, and Crawlability.
 */
import type { Browser, Page, Cookie } from 'puppeteer';
import { type SEOAnalysisResult } from './analyzers/seo/index.js';
import { type MobileAnalysisResult } from './analyzers/mobile/index.js';
import { type UXAnalysisResult } from './analyzers/ux/index.js';
import { type ContentAnalysisResult } from './analyzers/content/index.js';
import { type BestPracticesAnalysisResult } from './analyzers/best-practices/index.js';
import { type ResponsivenessAnalysisResult } from './analyzers/responsiveness/index.js';
import { type CrawlabilityAnalysisResult } from './analyzers/crawlability/index.js';
import type { PerformanceAnalysisResult, SecurityAnalysisResult } from './types/analysis.js';
/**
 * Complete analysis result for a page.
 */
export interface AnalysisResult {
    /** URL that was analyzed */
    url: string;
    /** Timestamp of analysis */
    analyzedAt: Date;
    /** SEO analysis results */
    seo: SEOAnalysisResult | null;
    /** Performance analysis results */
    performance: PerformanceAnalysisResult | null;
    /** Security analysis results */
    security: SecurityAnalysisResult | null;
    /** Mobile optimization analysis results */
    mobile: MobileAnalysisResult | null;
    /** User Experience analysis results */
    ux: UXAnalysisResult | null;
    /** Content architecture analysis results */
    content: ContentAnalysisResult | null;
    /** Best practices analysis results */
    bestPractices: BestPracticesAnalysisResult | null;
    /** Responsiveness analysis results */
    responsiveness: ResponsivenessAnalysisResult | null;
    /** Crawlability analysis results */
    crawlability: CrawlabilityAnalysisResult | null;
    /** Summary statistics */
    summary: {
        totalFindings: number;
        errors: number;
        warnings: number;
        infos: number;
    };
}
/**
 * Options for running analysis.
 */
export interface AnalysisOptions {
    /** Puppeteer browser instance */
    browser: Browser;
    /** Puppeteer page instance */
    page: Page;
    /** URL being analyzed */
    url: string;
    /** HTML content of the page */
    html: string;
    /** Response headers from the page */
    responseHeaders: Record<string, string>;
    /** Cookies from the page */
    cookies: Cookie[];
    /** Network requests made by the page */
    requests: {
        url: string;
        type: string;
    }[];
    /** Optional Google PageSpeed Insights API key */
    apiKey?: string;
    /** Final URL after redirects (defaults to url if not provided) */
    finalUrl?: string;
    /** Redirect history (URLs visited during redirect chain) */
    redirectHistory?: string[];
}
/**
 * Run comprehensive website analysis.
 *
 * @param options - Analysis options including browser, page, and URL
 * @returns Complete analysis result with SEO, Performance, and Security findings
 */
export declare function runAnalysis(options: AnalysisOptions): Promise<AnalysisResult>;
//# sourceMappingURL=analyzer.d.ts.map