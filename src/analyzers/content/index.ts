/**
 * Content Architecture analyzers barrel export.
 * Re-exports all content analysis functions and provides orchestrator.
 *
 * Content analyzers:
 * - CONT-01: Contrast (color contrast from Lighthouse)
 * - CONT-02: Readability (Flesch-Kincaid scoring)
 * - CONT-03: Heading Hierarchy (logical H1-H6 flow)
 * - CONT-04: Content Density (text-to-HTML ratio, structure)
 * - CONT-05: Content Clarity (value proposition, CTA visibility, business purpose)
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
import {
  analyzeContentClarity,
  type ContentClarityResult,
} from './clarity-analyzer.js';
import {
  analyzeContentClarityWithAI,
  type AIClarityResult,
} from './ai-clarity-analyzer.js';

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
export {
  analyzeContentClarity,
  type ContentClarityResult,
} from './clarity-analyzer.js';
export {
  analyzeContentClarityWithAI,
  type AIClarityResult,
} from './ai-clarity-analyzer.js';

/**
 * Complete content analysis result combining all 5 analyzers.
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
  /** CONT-05: Content clarity analysis */
  clarity: {
    /** Whether AI was used for this analysis (vs pattern-based fallback) */
    usedAI: boolean;
    /** Whether the value proposition is clear */
    hasClearValueProp: boolean;
    /** Whether the business purpose is clear */
    isPurposeClear: boolean;
    /** Number of CTAs found */
    ctaCount: number;
    /** Whether CTAs are descriptive */
    hasDescriptiveCtas: boolean;
    /** Whether page is image-heavy with little text */
    isImageHeavy: boolean;
    /** Overall clarity score */
    clarityScore: number;
    /** AI analysis details (only present if usedAI is true) */
    aiAnalysis?: {
      headlineAnalysis: string;
      purposeAnalysis: string;
      ctaAnalysis: string;
      inferredBusiness: string | null;
      confidence: 'high' | 'medium' | 'low' | 'unclear';
    };
  };
  /** Aggregated findings from all analyzers */
  findings: Finding[];
  /** Aggregated recommendations from all analyzers */
  recommendations: Recommendation[];
}

/**
 * Run complete content architecture analysis.
 *
 * Runs all 5 content analyzers and aggregates results:
 * - CONT-01: Contrast (requires Lighthouse rawAudits)
 * - CONT-02: Readability (requires Cheerio for text extraction)
 * - CONT-03: Heading hierarchy (requires Cheerio)
 * - CONT-04: Content density (requires Cheerio + raw HTML)
 * - CONT-05: Content clarity (value proposition, CTAs, business purpose)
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

  // CONT-05: Content clarity analysis
  const clarityResult = analyzeContentClarity($);

  // Aggregate all findings
  const findings: Finding[] = [
    ...contrastResult.findings,
    ...readabilityResult.findings,
    ...headingResult.findings,
    ...densityResult.findings,
    ...clarityResult.findings,
  ];

  // Aggregate all recommendations
  const recommendations: Recommendation[] = [
    ...contrastResult.recommendations,
    ...readabilityResult.recommendations,
    ...headingResult.recommendations,
    ...densityResult.recommendations,
    ...clarityResult.recommendations,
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
    clarity: {
      usedAI: false,
      hasClearValueProp: clarityResult.valueProposition.hasClearValueProp,
      isPurposeClear: clarityResult.businessClarity.isPurposeClear,
      ctaCount: clarityResult.cta.count,
      hasDescriptiveCtas: clarityResult.cta.hasDescriptiveLabels,
      isImageHeavy: clarityResult.businessClarity.isImageHeavy,
      clarityScore: clarityResult.clarityScore,
    },
    findings,
    recommendations,
  };
}

/**
 * Run complete content architecture analysis with AI-powered clarity analysis.
 *
 * This async version attempts to use AI for content clarity analysis (CONT-05),
 * falling back to pattern-based analysis if the API key is not available or
 * the AI call fails.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param html - Raw HTML string (for density calculation)
 * @param rawAudits - Lighthouse rawAudits object (for contrast analysis, nullable)
 * @returns Complete content analysis result (with AI-enhanced clarity if available)
 */
export async function runContentAnalysisAsync(
  $: CheerioAPI,
  html: string,
  rawAudits: Record<string, unknown> | null
): Promise<ContentAnalysisResult> {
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
  const readabilityResult = analyzeReadability($);

  // CONT-03: Heading hierarchy analysis
  const headingResult = analyzeHeadingHierarchy($);

  // CONT-04: Content density analysis
  const densityResult = analyzeContentDensity($, html);

  // CONT-05: Content clarity analysis - try AI first, fall back to pattern-based
  let clarityUsedAI = false;
  let clarityData: {
    hasClearValueProp: boolean;
    isPurposeClear: boolean;
    ctaCount: number;
    hasDescriptiveCtas: boolean;
    isImageHeavy: boolean;
    clarityScore: number;
    aiAnalysis?: {
      headlineAnalysis: string;
      purposeAnalysis: string;
      ctaAnalysis: string;
      inferredBusiness: string | null;
      confidence: 'high' | 'medium' | 'low' | 'unclear';
    };
  };
  let clarityFindings: Finding[] = [];
  let clarityRecommendations: Recommendation[] = [];

  // Try AI-powered analysis first
  const aiClarityResult = await analyzeContentClarityWithAI($);

  if (aiClarityResult) {
    // AI analysis succeeded
    clarityUsedAI = true;
    clarityData = {
      hasClearValueProp: aiClarityResult.valueProposition.hasClearValueProp,
      isPurposeClear: aiClarityResult.businessClarity.isPurposeClear,
      ctaCount: aiClarityResult.cta.count,
      hasDescriptiveCtas: aiClarityResult.cta.hasDescriptiveLabels,
      isImageHeavy: aiClarityResult.businessClarity.isImageHeavy,
      clarityScore: aiClarityResult.clarityScore,
      aiAnalysis: {
        headlineAnalysis: aiClarityResult.valueProposition.headlineAnalysis,
        purposeAnalysis: aiClarityResult.businessClarity.purposeAnalysis,
        ctaAnalysis: aiClarityResult.cta.ctaAnalysis,
        inferredBusiness: aiClarityResult.businessClarity.inferredBusiness,
        confidence: aiClarityResult.businessClarity.confidence,
      },
    };
    clarityFindings = aiClarityResult.findings;
    clarityRecommendations = aiClarityResult.recommendations;
  } else {
    // Fall back to pattern-based analysis
    const patternClarityResult = analyzeContentClarity($);
    clarityData = {
      hasClearValueProp: patternClarityResult.valueProposition.hasClearValueProp,
      isPurposeClear: patternClarityResult.businessClarity.isPurposeClear,
      ctaCount: patternClarityResult.cta.count,
      hasDescriptiveCtas: patternClarityResult.cta.hasDescriptiveLabels,
      isImageHeavy: patternClarityResult.businessClarity.isImageHeavy,
      clarityScore: patternClarityResult.clarityScore,
    };
    clarityFindings = patternClarityResult.findings;
    clarityRecommendations = patternClarityResult.recommendations;
  }

  // Aggregate all findings
  const findings: Finding[] = [
    ...contrastResult.findings,
    ...readabilityResult.findings,
    ...headingResult.findings,
    ...densityResult.findings,
    ...clarityFindings,
  ];

  // Aggregate all recommendations
  const recommendations: Recommendation[] = [
    ...contrastResult.recommendations,
    ...readabilityResult.recommendations,
    ...headingResult.recommendations,
    ...densityResult.recommendations,
    ...clarityRecommendations,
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
    clarity: {
      usedAI: clarityUsedAI,
      ...clarityData,
    },
    findings,
    recommendations,
  };
}
