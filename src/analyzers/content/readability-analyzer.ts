/**
 * Readability analyzer for content analysis.
 * Calculates reading level using text-readability-ts library.
 * CONT-02: Reading level
 */

import * as readabilityModule from 'text-readability-ts';
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Interface for the text-readability-ts library methods we use.
 */
interface ReadabilityLib {
  fleschReadingEase(text: string): number;
  fleschKincaidGrade(text: string): number;
  textStandard(text: string, floatOutput?: boolean): string | number;
  lexiconCount(text: string, removePunctuation?: boolean): number;
  sentenceCount(text: string): number;
}

// Handle text-readability-ts CJS/ESM interop
// The library exports a class instance via module.exports = readability
// In ESM context, this becomes either the default export or the module itself
const readability = (
  'default' in readabilityModule
    ? (readabilityModule as unknown as { default: ReadabilityLib }).default
    : readabilityModule as unknown as ReadabilityLib
);

/**
 * Result of readability analysis.
 */
export interface ReadabilityAnalysisResult {
  /** Flesch Reading Ease score (0-100, higher = easier) */
  fleschReadingEase: number;
  /** Flesch-Kincaid Grade Level (US grade level) */
  fleschKincaidGrade: number;
  /** Text Standard (consensus grade level from multiple formulas) */
  textStandard: string;
  /** Word count of analyzed text */
  wordCount: number;
  /** Sentence count of analyzed text */
  sentenceCount: number;
  /** Average words per sentence */
  avgWordsPerSentence: number;
  /** Reading difficulty classification */
  difficulty: 'easy' | 'standard' | 'difficult' | 'very-difficult';
  /** Findings based on readability analysis */
  findings: Finding[];
  /** Recommendations for improving readability */
  recommendations: Recommendation[];
}

/**
 * Flesch Reading Ease score interpretation thresholds.
 */
const FLESCH_THRESHOLDS = {
  veryEasy: 90,      // 5th grade level
  easy: 80,          // 6th grade level
  fairlyEasy: 70,    // 7th grade level
  standard: 60,      // 8th-9th grade level (recommended for web)
  fairlyDifficult: 50, // 10th-12th grade level
  difficult: 30,     // College level
  // Below 30: College graduate level (very difficult)
};

/**
 * Recommended grade level for web content.
 * Most web content should be at or below 8th grade level.
 */
const RECOMMENDED_GRADE_LEVEL = 8;

/**
 * Minimum word count for reliable analysis.
 */
const MINIMUM_WORD_COUNT = 100;

/**
 * Selectors for elements to exclude from main content extraction.
 */
const EXCLUDE_SELECTORS = [
  'nav',
  'header',
  'footer',
  'aside',
  '.nav',
  '.navigation',
  '.header',
  '.footer',
  '.sidebar',
  '.menu',
  '.breadcrumb',
  '.pagination',
  '[role="navigation"]',
  '[role="banner"]',
  '[role="contentinfo"]',
  '[role="complementary"]',
  'script',
  'style',
  'noscript',
  'iframe',
  'svg',
];

/**
 * Selectors for main content areas (priority order).
 */
const MAIN_CONTENT_SELECTORS = [
  'main',
  '[role="main"]',
  'article',
  '.content',
  '.main-content',
  '.post-content',
  '.entry-content',
  '.article-body',
  '#content',
  '#main',
];

/**
 * Extracts main content text from HTML, excluding navigation/footer.
 */
function extractMainContent($: CheerioAPI): string {
  // Remove elements that should be excluded
  for (const selector of EXCLUDE_SELECTORS) {
    $(selector).remove();
  }

  // Try to find main content area
  let contentElement = null;
  for (const selector of MAIN_CONTENT_SELECTORS) {
    const found = $(selector).first();
    if (found.length > 0) {
      contentElement = found;
      break;
    }
  }

  // If no main content found, use body
  const textSource = contentElement || $('body');

  // Extract text content
  const text = textSource.text();

  // Clean up whitespace
  return text
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Determines difficulty classification based on Flesch Reading Ease score.
 */
function classifyDifficulty(fleschScore: number): ReadabilityAnalysisResult['difficulty'] {
  if (fleschScore >= FLESCH_THRESHOLDS.standard) {
    return 'easy';
  } else if (fleschScore >= FLESCH_THRESHOLDS.fairlyDifficult) {
    return 'standard';
  } else if (fleschScore >= FLESCH_THRESHOLDS.difficult) {
    return 'difficult';
  } else {
    return 'very-difficult';
  }
}

/**
 * Generates findings based on readability metrics.
 */
function generateFindings(
  fleschEase: number,
  fkGrade: number,
  wordCount: number,
  avgWordsPerSentence: number
): Finding[] {
  const findings: Finding[] = [];

  // Check for insufficient content
  if (wordCount < MINIMUM_WORD_COUNT) {
    findings.push({
      severity: 'info',
      code: 'CONT_LOW_WORD_COUNT',
      message: `Low word count (${wordCount} words) - readability analysis may be less accurate`,
      details: `For reliable readability analysis, pages should have at least ${MINIMUM_WORD_COUNT} words of content.`,
    });
  }

  // Check Flesch-Kincaid grade level
  if (fkGrade > RECOMMENDED_GRADE_LEVEL + 4) {
    // More than 4 grades above recommended (college level)
    findings.push({
      severity: 'error',
      code: 'CONT_VERY_DIFFICULT',
      message: `Content is very difficult to read (Grade ${fkGrade.toFixed(1)})`,
      details: `Content requires college-level reading ability. Web content should generally be at ${RECOMMENDED_GRADE_LEVEL}th grade level or below for broad accessibility.`,
    });
  } else if (fkGrade > RECOMMENDED_GRADE_LEVEL) {
    findings.push({
      severity: 'warning',
      code: 'CONT_DIFFICULT',
      message: `Content may be difficult for some readers (Grade ${fkGrade.toFixed(1)})`,
      details: `Recommended reading level for web content is ${RECOMMENDED_GRADE_LEVEL}th grade or below.`,
    });
  }

  // Check Flesch Reading Ease
  if (fleschEase < FLESCH_THRESHOLDS.difficult) {
    findings.push({
      severity: 'warning',
      code: 'CONT_LOW_FLESCH',
      message: `Low Flesch Reading Ease score (${fleschEase.toFixed(1)})`,
      details: 'Scores below 30 indicate very difficult text that requires advanced reading skills.',
    });
  }

  // Check average sentence length
  if (avgWordsPerSentence > 25) {
    findings.push({
      severity: 'warning',
      code: 'CONT_LONG_SENTENCES',
      message: `Long average sentence length (${avgWordsPerSentence.toFixed(1)} words)`,
      details: 'Sentences averaging over 25 words can be difficult to follow. Aim for 15-20 words per sentence.',
    });
  }

  return findings;
}

/**
 * Generates recommendations based on readability metrics.
 */
function generateRecommendations(
  fkGrade: number,
  avgWordsPerSentence: number
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  if (fkGrade > RECOMMENDED_GRADE_LEVEL) {
    recommendations.push({
      priority: fkGrade > RECOMMENDED_GRADE_LEVEL + 4 ? 'high' : 'medium',
      code: 'CONT_SIMPLIFY_TEXT',
      message: 'Simplify content to improve readability',
      codeExample: `Tips for improving readability:

1. Use shorter sentences (15-20 words average)
2. Use simpler words (prefer "use" over "utilize")
3. Break up long paragraphs (3-4 sentences each)
4. Use bullet points and lists
5. Define technical terms when first used
6. Use active voice ("We shipped the product" not "The product was shipped")`,
    });
  }

  if (avgWordsPerSentence > 25) {
    recommendations.push({
      priority: 'medium',
      code: 'CONT_SHORTEN_SENTENCES',
      message: 'Break up long sentences',
      codeExample: `Before:
"The company announced that they would be implementing
a new policy that requires all employees to complete
the training module before the end of the quarter."

After:
"The company announced a new policy. All employees
must complete the training module before the quarter ends."`,
    });
  }

  return recommendations;
}

/**
 * Analyzes readability of page content.
 * Extracts main content (excluding nav/footer) and calculates reading level.
 *
 * @param $ - Cheerio instance with loaded HTML (will be modified)
 * @returns Readability analysis result with scores, findings, and recommendations
 */
export function analyzeReadability($: CheerioAPI): ReadabilityAnalysisResult {
  // Extract main content text
  const text = extractMainContent($);

  // Handle empty or minimal content
  if (!text || text.length < 50) {
    return {
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      textStandard: 'N/A',
      wordCount: 0,
      sentenceCount: 0,
      avgWordsPerSentence: 0,
      difficulty: 'easy',
      findings: [{
        severity: 'info',
        code: 'CONT_NO_CONTENT',
        message: 'Insufficient text content for readability analysis',
        details: 'The page does not contain enough text content to analyze readability.',
      }],
      recommendations: [],
    };
  }

  // Calculate readability metrics using text-readability-ts
  const fleschReadingEase = readability.fleschReadingEase(text);
  const fleschKincaidGrade = readability.fleschKincaidGrade(text);
  const textStandard = readability.textStandard(text) as string;
  const wordCount = readability.lexiconCount(text);
  const sentenceCount = readability.sentenceCount(text);
  const avgWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0;

  // Classify difficulty
  const difficulty = classifyDifficulty(fleschReadingEase);

  // Generate findings and recommendations
  const findings = generateFindings(
    fleschReadingEase,
    fleschKincaidGrade,
    wordCount,
    avgWordsPerSentence
  );
  const recommendations = generateRecommendations(fleschKincaidGrade, avgWordsPerSentence);

  return {
    fleschReadingEase,
    fleschKincaidGrade,
    textStandard,
    wordCount,
    sentenceCount,
    avgWordsPerSentence,
    difficulty,
    findings,
    recommendations,
  };
}
