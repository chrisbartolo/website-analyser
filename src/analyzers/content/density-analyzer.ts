/**
 * Content density analyzer for content architecture.
 * Calculates text-to-HTML ratio, word count, paragraph metrics.
 * CONT-04: Content organization/density
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result of content density analysis.
 */
export interface ContentDensityResult {
  /** Ratio of visible text to total HTML size (0-100) */
  textToHtmlRatio: number;
  /** Total HTML size in bytes */
  htmlSize: number;
  /** Visible text size in bytes */
  textSize: number;
  /** Total word count of visible content */
  wordCount: number;
  /** Number of paragraphs */
  paragraphCount: number;
  /** Average words per paragraph */
  avgWordsPerParagraph: number;
  /** Number of list items */
  listItemCount: number;
  /** Number of images */
  imageCount: number;
  /** Content classification */
  contentType: 'sparse' | 'balanced' | 'dense' | 'code-heavy';
  /** Findings based on density analysis */
  findings: Finding[];
  /** Recommendations for improving content density */
  recommendations: Recommendation[];
}

/**
 * Text-to-HTML ratio thresholds.
 * Based on SEO best practices: 25-70% is generally considered healthy.
 */
const RATIO_THRESHOLDS = {
  /** Below this is too sparse */
  sparse: 10,
  /** Below this is low */
  low: 25,
  /** Above this may indicate too much text or little structure */
  high: 70,
};

/**
 * Minimum word count for meaningful content.
 */
const MIN_WORD_COUNT = 300;

/**
 * Ideal words per paragraph range.
 */
const PARAGRAPH_THRESHOLDS = {
  min: 40,
  ideal: 100,
  max: 200,
};

/**
 * Elements to exclude when extracting visible text.
 */
const EXCLUDE_ELEMENTS = [
  'script',
  'style',
  'noscript',
  'svg',
  'path',
  'meta',
  'link',
  'head',
];

/**
 * Extracts visible text content from HTML.
 */
function extractVisibleText($: CheerioAPI): string {
  // Clone to avoid modifying original
  const $body = $('body').clone();

  // Remove elements that don't contribute to visible text
  for (const tag of EXCLUDE_ELEMENTS) {
    $body.find(tag).remove();
  }

  // Get text content
  const text = $body.text();

  // Normalize whitespace
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Counts words in text.
 */
function countWords(text: string): number {
  if (!text || text.trim().length === 0) {
    return 0;
  }
  return text.split(/\s+/).filter((word) => word.length > 0).length;
}

/**
 * Classifies content based on text-to-HTML ratio and structure.
 */
function classifyContent(
  ratio: number,
  wordCount: number,
  paragraphCount: number
): ContentDensityResult['contentType'] {
  // Check for code-heavy content (very low ratio with some content)
  if (ratio < RATIO_THRESHOLDS.sparse && wordCount > 50) {
    return 'code-heavy';
  }

  if (ratio < RATIO_THRESHOLDS.low) {
    return 'sparse';
  }

  if (ratio > RATIO_THRESHOLDS.high) {
    return 'dense';
  }

  return 'balanced';
}

/**
 * Generates findings based on content density analysis.
 */
function generateFindings(
  ratio: number,
  wordCount: number,
  paragraphCount: number,
  avgWordsPerParagraph: number,
  contentType: ContentDensityResult['contentType']
): Finding[] {
  const findings: Finding[] = [];

  // Text-to-HTML ratio findings
  if (ratio < RATIO_THRESHOLDS.sparse) {
    findings.push({
      severity: 'warning',
      code: 'CONT_SPARSE_CONTENT',
      message: `Very low text-to-HTML ratio (${ratio.toFixed(1)}%)`,
      details:
        'The page has very little visible text relative to HTML. This may indicate heavy use of scripts, styles, or framework code.',
    });
  } else if (ratio < RATIO_THRESHOLDS.low) {
    findings.push({
      severity: 'info',
      code: 'CONT_LOW_RATIO',
      message: `Low text-to-HTML ratio (${ratio.toFixed(1)}%)`,
      details:
        'Consider adding more content or reducing unnecessary HTML markup. Ideal ratio is 25-70%.',
    });
  } else if (ratio > RATIO_THRESHOLDS.high) {
    findings.push({
      severity: 'info',
      code: 'CONT_HIGH_RATIO',
      message: `High text-to-HTML ratio (${ratio.toFixed(1)}%)`,
      details:
        'The page is text-heavy. Consider adding visual elements, headings, or structural markup for better scannability.',
    });
  }

  // Word count findings
  if (wordCount < MIN_WORD_COUNT && wordCount > 0) {
    findings.push({
      severity: 'info',
      code: 'CONT_LOW_WORD_COUNT',
      message: `Low word count (${wordCount} words)`,
      details: `For SEO and user engagement, aim for at least ${MIN_WORD_COUNT} words of substantive content.`,
    });
  }

  // Paragraph structure findings
  if (paragraphCount === 0 && wordCount > 100) {
    findings.push({
      severity: 'warning',
      code: 'CONT_NO_PARAGRAPHS',
      message: 'Content not organized into paragraphs',
      details:
        'Using paragraph tags (<p>) improves readability and accessibility.',
    });
  } else if (avgWordsPerParagraph > PARAGRAPH_THRESHOLDS.max) {
    findings.push({
      severity: 'info',
      code: 'CONT_LONG_PARAGRAPHS',
      message: `Long paragraphs (avg ${avgWordsPerParagraph.toFixed(0)} words)`,
      details:
        'Paragraphs averaging over 200 words can be harder to read. Consider breaking them up.',
    });
  }

  // Content type findings
  if (contentType === 'code-heavy') {
    findings.push({
      severity: 'info',
      code: 'CONT_CODE_HEAVY',
      message: 'Page appears code-heavy',
      details:
        'The page has significant HTML/JavaScript/CSS relative to visible content. This is common for interactive applications.',
    });
  }

  return findings;
}

/**
 * Generates recommendations based on content density issues.
 */
function generateRecommendations(
  ratio: number,
  wordCount: number,
  paragraphCount: number,
  avgWordsPerParagraph: number
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  if (ratio < RATIO_THRESHOLDS.low) {
    recommendations.push({
      priority: 'medium',
      code: 'CONT_ADD_CONTENT',
      message: 'Add more visible content to improve text-to-HTML ratio',
      codeExample: `<!-- Add meaningful content to your page -->
<article>
  <h1>Your Topic</h1>
  <p>Substantive introduction that provides value to readers...</p>

  <h2>Key Points</h2>
  <ul>
    <li>Important point with explanation</li>
    <li>Another key insight</li>
  </ul>
</article>`,
    });
  }

  if (wordCount < MIN_WORD_COUNT && wordCount > 0) {
    recommendations.push({
      priority: 'low',
      code: 'CONT_EXPAND_CONTENT',
      message: `Expand content to at least ${MIN_WORD_COUNT} words`,
      codeExample: `Tips for adding valuable content:
- Answer common user questions
- Provide detailed explanations
- Include examples and use cases
- Add relevant statistics or data
- Include FAQs section`,
    });
  }

  if (paragraphCount === 0 && wordCount > 100) {
    recommendations.push({
      priority: 'medium',
      code: 'CONT_USE_PARAGRAPHS',
      message: 'Organize content into paragraphs',
      codeExample: `<!-- Structure content with paragraphs -->
<p>First paragraph introduces the topic and provides context...</p>

<p>Second paragraph develops the main points...</p>

<p>Third paragraph provides examples or supporting details...</p>`,
    });
  }

  if (avgWordsPerParagraph > PARAGRAPH_THRESHOLDS.max) {
    recommendations.push({
      priority: 'low',
      code: 'CONT_BREAK_PARAGRAPHS',
      message: 'Break long paragraphs into smaller chunks',
      codeExample: `<!-- Instead of one long paragraph -->
<p>Very long paragraph with multiple topics...</p>

<!-- Break into focused paragraphs -->
<p>First topic with its key points.</p>
<p>Second topic with related information.</p>
<p>Third topic with supporting details.</p>`,
    });
  }

  return recommendations;
}

/**
 * Analyzes content density and organization of a page.
 * Calculates text-to-HTML ratio, word count, and paragraph metrics.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @param html - Raw HTML string for size calculation
 * @returns Content density analysis result
 */
export function analyzeContentDensity(
  $: CheerioAPI,
  html: string
): ContentDensityResult {
  // Calculate sizes
  const htmlSize = Buffer.byteLength(html, 'utf8');
  const visibleText = extractVisibleText($);
  const textSize = Buffer.byteLength(visibleText, 'utf8');

  // Calculate ratio
  const textToHtmlRatio = htmlSize > 0 ? (textSize / htmlSize) * 100 : 0;

  // Calculate word metrics
  const wordCount = countWords(visibleText);

  // Count paragraphs and calculate average words per paragraph
  const paragraphs = $('p');
  const paragraphCount = paragraphs.length;

  let totalParagraphWords = 0;
  paragraphs.each((_index, el) => {
    const pText = $(el).text().trim();
    totalParagraphWords += countWords(pText);
  });

  const avgWordsPerParagraph =
    paragraphCount > 0 ? totalParagraphWords / paragraphCount : 0;

  // Count other content elements
  const listItemCount = $('li').length;
  const imageCount = $('img').length;

  // Classify content type
  const contentType = classifyContent(textToHtmlRatio, wordCount, paragraphCount);

  // Generate findings and recommendations
  const findings = generateFindings(
    textToHtmlRatio,
    wordCount,
    paragraphCount,
    avgWordsPerParagraph,
    contentType
  );
  const recommendations = generateRecommendations(
    textToHtmlRatio,
    wordCount,
    paragraphCount,
    avgWordsPerParagraph
  );

  return {
    textToHtmlRatio,
    htmlSize,
    textSize,
    wordCount,
    paragraphCount,
    avgWordsPerParagraph,
    listItemCount,
    imageCount,
    contentType,
    findings,
    recommendations,
  };
}
