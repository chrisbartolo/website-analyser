/**
 * Mobile analyzers module.
 * Exports all mobile optimization analyzers and their result types.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import { analyzeViewport } from './viewport-analyzer.js';
import { extractMobileAudit } from './mobile-audit-analyzer.js';

// Re-export individual analyzers and types
export { analyzeViewport } from './viewport-analyzer.js';
export type { ViewportAnalysisResult, ViewportConfig } from './viewport-analyzer.js';

export { extractMobileAudit } from './mobile-audit-analyzer.js';
export type {
  MobileAuditResult,
  TapTargetData,
  FontSizeData,
  ContentWidthData,
  MetaViewportAuditData,
} from './mobile-audit-analyzer.js';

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
export function runMobileAnalysis(
  $: CheerioAPI,
  rawAudits?: Record<string, unknown>
): MobileAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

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
