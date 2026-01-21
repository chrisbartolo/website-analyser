/**
 * Content Architecture analyzers barrel export.
 * Re-exports all content analysis functions and provides orchestrator.
 *
 * Content analyzers:
 * - CONT-01: Contrast (color contrast from Lighthouse)
 * - CONT-02: Readability (Flesch-Kincaid scoring)
 * - CONT-03: Heading Hierarchy (logical H1-H6 flow)
 * - CONT-04: Content Density (text-to-HTML ratio, structure)
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

// Import individual analyzers
import {
  extractContrastAudit,
  type ContrastAnalysisResult,
} from './contrast-analyzer.js';
import {
  analyzeReadability,
  type ReadabilityAnalysisResult,
} from './readability-analyzer.js';
import {
  analyzeHeadingHierarchy,
  type HeadingHierarchyResult,
} from './heading-hierarchy-analyzer.js';
import {
  analyzeContentDensity,
  type ContentDensityResult,
} from './density-analyzer.js';

// Re-export individual analyzers and their types
export {
  extractContrastAudit,
  type ContrastAnalysisResult,
} from './contrast-analyzer.js';
export {
  analyzeReadability,
  type ReadabilityAnalysisResult,
} from './readability-analyzer.js';
export {
  analyzeHeadingHierarchy,
  type HeadingHierarchyResult,
} from './heading-hierarchy-analyzer.js';
export {
  analyzeContentDensity,
  type ContentDensityResult,
} from './density-analyzer.js';

/**
 * Complete content analysis result combining all 4 analyzers.
 */
export interface ContentAnalysisResult {
  /** CONT-01: Color contrast analysis (from Lighthouse) */
  contrast: {
    passed: boolean;
    score: number | null;
    failingElementsCount: number;
  };
  /** CONT-02: Reading level analysis */
  readability: {
    fleschReadingEase: number;
    fleschKincaidGrade: number;
    textStandard: string;
    wordCount: number;
    sentenceCount: number;
    difficulty: 'easy' | 'standard' | 'difficult' | 'very-difficult';
  };
  /** CONT-03: Heading hierarchy analysis */
  headingHierarchy: {
    hasLogicalFlow: boolean;
    h1Count: number;
    skippedLevelCount: number;
    emptyHeadingCount: number;
    totalHeadings: number;
  };
  /** CONT-04: Content density analysis */
  contentDensity: {
    textToHtmlRatio: number;
    wordCount: number;
    paragraphCount: number;
    avgWordsPerParagraph: number;
    contentType: 'sparse' | 'balanced' | 'dense' | 'code-heavy';
  };
  /** Aggregated findings from all analyzers */
  findings: Finding[];
  /** Aggregated recommendations from all analyzers */
  recommendations: Recommendation[];
}

/**
 * Run complete content architecture analysis.
 *
 * Runs all 4 content analyzers and aggregates results:
 * - CONT-01: Contrast (requires Lighthouse rawAudits)
 * - CONT-02: Readability (requires Cheerio for text extraction)
 * - CONT-03: Heading hierarchy (requires Cheerio)
 * - CONT-04: Content density (requires Cheerio + raw HTML)
 *
 * Note: For CONT-02 readability analysis, you should pass a cloned Cheerio
 * instance since it modifies the DOM to extract main content.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param html - Raw HTML string (for density calculation)
 * @param rawAudits - Lighthouse rawAudits object (for contrast analysis, nullable)
 * @returns Complete content analysis result
 */
export function runContentAnalysis(
  $: CheerioAPI,
  html: string,
  rawAudits: Record<string, unknown> | null
): ContentAnalysisResult {
  // CONT-01: Contrast analysis (from Lighthouse)
  const contrastResult = rawAudits
    ? extractContrastAudit(rawAudits)
    : {
        passed: true,
        score: null,
        failingElementsCount: 0,
        issues: [],
        findings: [] as Finding[],
        recommendations: [] as Recommendation[],
      };

  // CONT-02: Readability analysis
  // Note: analyzeReadability modifies the DOM, so results may affect subsequent calls
  const readabilityResult = analyzeReadability($);

  // CONT-03: Heading hierarchy analysis
  const headingResult = analyzeHeadingHierarchy($);

  // CONT-04: Content density analysis
  const densityResult = analyzeContentDensity($, html);

  // Aggregate all findings
  const findings: Finding[] = [
    ...contrastResult.findings,
    ...readabilityResult.findings,
    ...headingResult.findings,
    ...densityResult.findings,
  ];

  // Aggregate all recommendations
  const recommendations: Recommendation[] = [
    ...contrastResult.recommendations,
    ...readabilityResult.recommendations,
    ...headingResult.recommendations,
    ...densityResult.recommendations,
  ];

  return {
    contrast: {
      passed: contrastResult.passed,
      score: contrastResult.score,
      failingElementsCount: contrastResult.failingElementsCount,
    },
    readability: {
      fleschReadingEase: readabilityResult.fleschReadingEase,
      fleschKincaidGrade: readabilityResult.fleschKincaidGrade,
      textStandard: readabilityResult.textStandard,
      wordCount: readabilityResult.wordCount,
      sentenceCount: readabilityResult.sentenceCount,
      difficulty: readabilityResult.difficulty,
    },
    headingHierarchy: {
      hasLogicalFlow: headingResult.hasLogicalFlow,
      h1Count: headingResult.h1Count,
      skippedLevelCount: headingResult.skippedLevels.length,
      emptyHeadingCount: headingResult.emptyHeadingCount,
      totalHeadings: headingResult.totalHeadings,
    },
    contentDensity: {
      textToHtmlRatio: densityResult.textToHtmlRatio,
      wordCount: densityResult.wordCount,
      paragraphCount: densityResult.paragraphCount,
      avgWordsPerParagraph: densityResult.avgWordsPerParagraph,
      contentType: densityResult.contentType,
    },
    findings,
    recommendations,
  };
}
