/**
 * Result types for SEO, Performance, and Security analyzers.
 * Each analyzer produces a structured result with findings and recommendations.
 */

import type { Finding, Recommendation } from './findings.js';

// ============================================================================
// SEO Analysis Types
// ============================================================================

/**
 * Metadata value with analysis details.
 */
export interface MetaValue {
  value: string | null;
  length: number;
  isOptimal: boolean;
}

/**
 * Open Graph metadata for social sharing.
 */
export interface OpenGraphData {
  title: string | null;
  description: string | null;
  image: string | null;
  url: string | null;
  type: string | null;
  siteName: string | null;
}

/**
 * Twitter Card metadata.
 */
export interface TwitterCardData {
  card: string | null;
  title: string | null;
  description: string | null;
  image: string | null;
  site: string | null;
}

/**
 * Heading structure analysis.
 */
export interface HeadingsData {
  h1Count: number;
  h1Text: string[];
  hierarchy: string[];
  hasProperHierarchy: boolean;
}

/**
 * Canonical URL analysis.
 */
export interface CanonicalData {
  url: string | null;
  isValid: boolean;
  matchesPage: boolean;
}

/**
 * robots.txt analysis.
 */
export interface RobotsTxtData {
  exists: boolean;
  sitemaps: string[];
  isAllowed: boolean;
  crawlDelay: number | null;
}

/**
 * Sitemap analysis.
 */
export interface SitemapData {
  exists: boolean;
  urls: string[];
  urlCount: number;
}

/**
 * Image alt text coverage analysis.
 */
export interface ImagesData {
  total: number;
  withAlt: number;
  withoutAlt: number;
  altCoverage: number;
}

/**
 * Structured data (JSON-LD) analysis.
 */
export interface StructuredDataData {
  jsonLdBlocks: unknown[];
  types: string[];
  valid: boolean;
}

/**
 * Complete SEO analysis result.
 */
export interface SEOAnalysisResult {
  meta: {
    title: MetaValue;
    description: MetaValue;
    keywords: MetaValue;
    robots: MetaValue;
  };
  openGraph: OpenGraphData;
  twitterCard: TwitterCardData;
  headings: HeadingsData;
  canonical: CanonicalData;
  robotsTxt: RobotsTxtData;
  sitemap: SitemapData;
  images: ImagesData;
  structuredData: StructuredDataData;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Performance Analysis Types
// ============================================================================

/**
 * Lighthouse-style performance scores (0-100).
 */
export interface PerformanceScores {
  performance: number;
  seo: number;
  accessibility: number;
  bestPractices: number;
}

/**
 * Core Web Vitals metrics.
 * Note: TBT is used as a proxy for INP in lab testing.
 */
export interface CoreWebVitals {
  /** Largest Contentful Paint in milliseconds */
  lcp: number | null;
  /** Cumulative Layout Shift (unitless) */
  cls: number | null;
  /** Total Blocking Time in milliseconds (proxy for INP) */
  tbt: number | null;
}

/**
 * Page load timing metrics.
 */
export interface LoadMetrics {
  /** First Contentful Paint in milliseconds */
  fcp: number | null;
  /** Time to First Byte in milliseconds */
  ttfb: number | null;
  /** Speed Index in milliseconds */
  speedIndex: number | null;
  /** Time to Interactive in milliseconds */
  tti: number | null;
}

/**
 * Image resource for optimization tracking.
 */
export interface OversizedImage {
  url: string;
  size: number;
  width?: number;
  height?: number;
}

/**
 * Image optimization analysis.
 */
export interface ImageOptimizationData {
  total: number;
  optimized: number;
  unoptimized: number;
  oversized: OversizedImage[];
}

/**
 * Render-blocking resource.
 */
export interface BlockingResource {
  url: string;
  transferSize?: number;
}

/**
 * Render-blocking resources analysis.
 */
export interface BlockingResourcesData {
  css: BlockingResource[];
  js: BlockingResource[];
  total: number;
}

/**
 * Complete performance analysis result.
 */
export interface PerformanceAnalysisResult {
  scores: PerformanceScores;
  coreWebVitals: CoreWebVitals;
  loadMetrics: LoadMetrics;
  images: ImageOptimizationData;
  blockingResources: BlockingResourcesData;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Security Analysis Types
// ============================================================================

/**
 * SSL certificate analysis.
 */
export interface SSLData {
  valid: boolean;
  daysRemaining: number;
  validFrom: string | null;
  validTo: string | null;
  issuer: string | null;
}

/**
 * HTTPS enforcement analysis.
 */
export interface HTTPSData {
  enforced: boolean;
  redirectsToHttps: boolean;
}

/**
 * Mixed content resource.
 */
export interface MixedContentResource {
  url: string;
  type: string;
}

/**
 * Mixed content analysis.
 */
export interface MixedContentData {
  found: boolean;
  resources: MixedContentResource[];
}

/**
 * Security headers analysis.
 */
export interface SecurityHeadersData {
  present: Record<string, string>;
  missing: string[];
  configured: string[];
}

/**
 * Insecure cookie details.
 */
export interface InsecureCookie {
  name: string;
  issues: string[];
}

/**
 * Cookie security analysis.
 */
export interface CookieSecurityData {
  total: number;
  secure: number;
  httpOnly: number;
  sameSite: number;
  insecure: InsecureCookie[];
}

/**
 * Complete security analysis result.
 */
export interface SecurityAnalysisResult {
  ssl: SSLData;
  https: HTTPSData;
  mixedContent: MixedContentData;
  headers: SecurityHeadersData;
  cookies: CookieSecurityData;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Best Practices Analysis Types
// ============================================================================

/**
 * HTML structure validation data.
 */
export interface HtmlStructureData {
  hasDoctype: boolean;
  doctypeValid: boolean;
  obsoleteTags: string[];
  deprecatedAttributes: string[];
}

/**
 * Accessibility basics data extracted from Lighthouse.
 */
export interface AccessibilityBasicsData {
  lighthouseScore: number | null;
  altTextCoverage: number;
  ariaIssueCount: number;
  contrastIssueCount: number;
}

/**
 * Keyboard navigation analysis data.
 */
export interface KeyboardNavData {
  tabIndexIssues: number;
  focusableCount: number;
  skipLinkExists: boolean;
}

/**
 * Broken links analysis data.
 */
export interface BrokenLinksData {
  checked: number;
  broken: string[];
  limited: boolean;  // true = single-page analysis only
}

/**
 * Redirect chain analysis data.
 */
export interface RedirectData {
  chainLength: number;
  finalUrl: string | null;
  intermediateUrls: string[];
}

/**
 * Complete best practices analysis result.
 */
export interface BestPracticesAnalysisResult {
  htmlStructure: HtmlStructureData;
  accessibility: AccessibilityBasicsData;
  keyboard: KeyboardNavData;
  brokenLinks: BrokenLinksData;
  redirects: RedirectData;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// UX Analysis Types
// ============================================================================

/**
 * Navigation structure data.
 */
export interface NavigationData {
  hasNavElement: boolean;
  navCount: number;
  hasAriaLabels: boolean;
  linkCount: number;
}

/**
 * Link visibility and discoverability data.
 */
export interface LinkVisibilityData {
  total: number;
  visibleCount: number;
  underlinedCount: number;
  colorDistinctCount: number;
}

/**
 * Click depth analysis data.
 * Note: limited=true means single-page analysis only (cannot crawl entire site).
 */
export interface ClickDepthData {
  internalLinkCount: number;
  externalLinkCount: number;
  limited: boolean;
}

/**
 * Page hierarchy and semantic landmark data.
 */
export interface HierarchyData {
  hasHeader: boolean;
  hasMain: boolean;
  hasFooter: boolean;
  hasNav: boolean;
  hasAside: boolean;
  landmarkCount: number;
}

/**
 * Complete UX analysis result.
 */
export interface UXAnalysisResult {
  navigation: NavigationData;
  linkVisibility: LinkVisibilityData;
  clickDepth: ClickDepthData;
  hierarchy: HierarchyData;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Mobile Analysis Types
// ============================================================================

/**
 * Viewport configuration analysis.
 */
export interface ViewportData {
  hasViewportMeta: boolean;
  width: string | null;
  initialScale: number | null;
  userScalable: boolean;
}

/**
 * Touch target analysis.
 */
export interface TouchTargetData {
  total: number;
  tooSmall: number;
  minSize: number;
  elements: Array<{
    selector: string;
    width: number;
    height: number;
  }>;
}

/**
 * Font size analysis for mobile readability.
 */
export interface FontSizeData {
  hasReadableBase: boolean;
  baseFontSize: number | null;
  smallTextCount: number;
}

/**
 * Complete mobile analysis result.
 */
export interface MobileAnalysisResult {
  viewport: ViewportData;
  touchTargets: TouchTargetData;
  fontSizes: FontSizeData;
  hasMediaQueries: boolean;
  mobileScore: number;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Content Analysis Types
// ============================================================================

/**
 * Readability scores.
 */
export interface ReadabilityData {
  fleschReadingEase: number | null;
  fleschKincaidGrade: number | null;
  textStandard: string | null;
  averageSentenceLength: number;
  averageWordLength: number;
}

/**
 * Word count statistics.
 */
export interface WordCountData {
  total: number;
  unique: number;
  paragraphs: number;
  sentences: number;
}

/**
 * Content quality indicators.
 */
export interface ContentQualityData {
  hasSubheadings: boolean;
  subheadingCount: number;
  hasBulletPoints: boolean;
  hasImages: boolean;
  imageToTextRatio: number;
}

/**
 * Keyword analysis.
 */
export interface KeywordData {
  topKeywords: Array<{
    word: string;
    count: number;
    density: number;
  }>;
  keywordDensity: number;
}

/**
 * Complete content analysis result.
 */
export interface ContentAnalysisResult {
  readability: ReadabilityData;
  wordCount: WordCountData;
  quality: ContentQualityData;
  keywords: KeywordData;
  contentScore: number;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Responsiveness Analysis Types
// ============================================================================

/**
 * Breakpoint analysis.
 */
export interface BreakpointData {
  hasBreakpoints: boolean;
  breakpoints: number[];
  mediaQueries: string[];
}

/**
 * Flexible layout analysis.
 */
export interface FlexibleLayoutData {
  usesFlexbox: boolean;
  usesGrid: boolean;
  usesPercentWidths: boolean;
  fixedWidthElements: number;
}

/**
 * Responsive images analysis.
 */
export interface ResponsiveImageData {
  total: number;
  withSrcset: number;
  withSizes: number;
  withPicture: number;
}

/**
 * Complete responsiveness analysis result.
 */
export interface ResponsivenessAnalysisResult {
  breakpoints: BreakpointData;
  layout: FlexibleLayoutData;
  images: ResponsiveImageData;
  responsiveScore: number;
  findings: Finding[];
  recommendations: Recommendation[];
}

// ============================================================================
// Crawlability Analysis Types
// ============================================================================

/**
 * Internal links analysis.
 */
export interface InternalLinksData {
  total: number;
  unique: number;
  broken: string[];
  orphaned: string[];
}

/**
 * External links analysis.
 */
export interface ExternalLinksData {
  total: number;
  unique: number;
  nofollow: number;
  broken: string[];
}

/**
 * URL structure analysis.
 */
export interface URLStructureData {
  isClean: boolean;
  hasTrailingSlash: boolean;
  depth: number;
  hasQueryParams: boolean;
  issues: string[];
}

/**
 * Indexability analysis.
 */
export interface IndexabilityData {
  isIndexable: boolean;
  hasNoindex: boolean;
  hasNofollow: boolean;
  canonicalMatches: boolean;
  blockedByRobots: boolean;
}

/**
 * Complete crawlability analysis result.
 */
export interface CrawlabilityAnalysisResult {
  internalLinks: InternalLinksData;
  externalLinks: ExternalLinksData;
  urlStructure: URLStructureData;
  indexability: IndexabilityData;
  crawlabilityScore: number;
  findings: Finding[];
  recommendations: Recommendation[];
}
