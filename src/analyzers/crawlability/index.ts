/**
 * Crawlability analyzers module.
 * Exports all crawlability-related analyzers and the orchestrator.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import {
  analyzeInternalLinks,
  type InternalLinksResult,
} from './internal-links-analyzer.js';
import {
  analyzeOrphanPages,
  type OrphanPagesResult,
} from './orphan-page-analyzer.js';
import {
  analyzeCrawlTraps,
  type CrawlTrapResult,
} from './crawl-trap-analyzer.js';

// Re-export individual analyzers and types
export { analyzeInternalLinks } from './internal-links-analyzer.js';
export type { InternalLinksResult, InternalLink } from './internal-links-analyzer.js';

export { analyzeOrphanPages } from './orphan-page-analyzer.js';
export type { OrphanPagesResult } from './orphan-page-analyzer.js';

export { analyzeCrawlTraps } from './crawl-trap-analyzer.js';
export type { CrawlTrapResult, CrawlTrapPattern } from './crawl-trap-analyzer.js';

/**
 * Complete crawlability analysis result.
 */
export interface CrawlabilityAnalysisResult {
  /** Internal links analysis */
  internalLinks: {
    totalLinks: number;
    uniqueLinks: number;
    navigationLinks: number;
    contentLinks: number;
    nofollowLinks: number;
  };
  /** Orphan pages analysis (limited) */
  orphanPages: {
    limited: boolean;
    potentialOrphanCount: number;
    sitemapUrlCount: number;
    linkedUrlCount: number;
  };
  /** Crawl trap analysis */
  crawlTraps: {
    hasTraps: boolean;
    trapCount: number;
    patternTypes: string[];
  };
  /** Aggregated findings */
  findings: Finding[];
  /** Aggregated recommendations */
  recommendations: Recommendation[];
}

/**
 * Run comprehensive crawlability analysis on a page.
 *
 * @param $ - Cheerio API instance loaded with the page HTML
 * @param pageUrl - The URL of the page being analyzed
 * @param sitemapUrls - Optional array of sitemap URLs for orphan detection
 * @returns Complete crawlability analysis result
 */
export function runCrawlabilityAnalysis(
  $: CheerioAPI,
  pageUrl: string,
  sitemapUrls: string[] = []
): CrawlabilityAnalysisResult {
  // Run internal links analysis
  const internalLinksResult = analyzeInternalLinks($, pageUrl);

  // Extract linked URLs for orphan analysis
  const linkedUrls = internalLinksResult.sampleLinks.map((link) => link.url);

  // Run orphan pages analysis
  const orphanResult = analyzeOrphanPages(sitemapUrls, linkedUrls);

  // Run crawl trap analysis
  const crawlTrapResult = analyzeCrawlTraps($, pageUrl);

  // Aggregate findings and recommendations
  const findings: Finding[] = [
    ...internalLinksResult.findings,
    ...orphanResult.findings,
    ...crawlTrapResult.findings,
  ];

  const recommendations: Recommendation[] = [
    ...internalLinksResult.recommendations,
    ...orphanResult.recommendations,
    ...crawlTrapResult.recommendations,
  ];

  return {
    internalLinks: {
      totalLinks: internalLinksResult.totalLinks,
      uniqueLinks: internalLinksResult.uniqueLinks,
      navigationLinks: internalLinksResult.navigationLinks,
      contentLinks: internalLinksResult.contentLinks,
      nofollowLinks: internalLinksResult.nofollowLinks,
    },
    orphanPages: {
      limited: orphanResult.limited,
      potentialOrphanCount: orphanResult.potentialOrphans.length,
      sitemapUrlCount: orphanResult.sitemapUrlCount,
      linkedUrlCount: orphanResult.linkedUrlCount,
    },
    crawlTraps: {
      hasTraps: crawlTrapResult.hasTraps,
      trapCount: crawlTrapResult.trapCount,
      patternTypes: crawlTrapResult.patterns.map((p) => p.type),
    },
    findings,
    recommendations,
  };
}
