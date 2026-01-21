/**
 * Meta tag analyzer for SEO analysis.
 * Extracts and validates title, description, keywords, and robots meta tags.
 * SEO-01: Meta tag analysis
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { MetaValue } from '../../types/analysis.js';

/**
 * Result of meta tag analysis.
 */
export interface MetaAnalysisResult {
  title: MetaValue;
  description: MetaValue;
  keywords: MetaValue;
  robots: MetaValue;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Title length thresholds.
 */
const TITLE_MIN_LENGTH = 30;
const TITLE_MAX_LENGTH = 60;

/**
 * Description length thresholds.
 */
const DESCRIPTION_MIN_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 160;

/**
 * Create a MetaValue object with optimal status calculation.
 */
function createMetaValue(
  value: string | null,
  minLength: number,
  maxLength: number
): MetaValue {
  const length = value?.length ?? 0;
  const isOptimal = value !== null && length >= minLength && length <= maxLength;
  return { value, length, isOptimal };
}

/**
 * Analyze meta tags in an HTML document.
 * Extracts title, description, keywords, and robots tags.
 * Validates lengths and generates findings and recommendations.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Meta analysis result with findings and recommendations
 */
export function analyzeMetaTags($: CheerioAPI): MetaAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Extract title
  const titleText = $('title').first().text().trim() || null;
  const title = createMetaValue(titleText, TITLE_MIN_LENGTH, TITLE_MAX_LENGTH);

  // Extract meta description
  const descriptionContent =
    $('meta[name="description"]').attr('content')?.trim() || null;
  const description = createMetaValue(
    descriptionContent,
    DESCRIPTION_MIN_LENGTH,
    DESCRIPTION_MAX_LENGTH
  );

  // Extract meta keywords
  const keywordsContent =
    $('meta[name="keywords"]').attr('content')?.trim() || null;
  const keywords: MetaValue = {
    value: keywordsContent,
    length: keywordsContent?.length ?? 0,
    isOptimal: keywordsContent !== null && keywordsContent.length > 0,
  };

  // Extract meta robots
  const robotsContent =
    $('meta[name="robots"]').attr('content')?.trim() || null;
  const robots: MetaValue = {
    value: robotsContent,
    length: robotsContent?.length ?? 0,
    isOptimal: true, // robots tag is informational, presence is what matters
  };

  // Generate findings for title
  if (title.value === null) {
    findings.push({
      severity: 'error',
      code: 'SEO_MISSING_TITLE',
      message: 'Page is missing a title tag',
      details:
        'The title tag is essential for SEO and appears in search engine results.',
    });
    recommendations.push({
      priority: 'high',
      code: 'SEO_ADD_TITLE',
      message: 'Add a descriptive title tag to the page',
      codeExample: '<title>Your Page Title - Site Name</title>',
    });
  } else if (title.length < TITLE_MIN_LENGTH) {
    findings.push({
      severity: 'warning',
      code: 'SEO_TITLE_TOO_SHORT',
      message: `Title is too short (${title.length} characters)`,
      details: `Optimal title length is ${TITLE_MIN_LENGTH}-${TITLE_MAX_LENGTH} characters. Short titles may not fully describe the page content.`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_LENGTHEN_TITLE',
      message: `Expand the title to at least ${TITLE_MIN_LENGTH} characters`,
      codeExample: '<title>Descriptive Page Title with Keywords - Site Name</title>',
    });
  } else if (title.length > TITLE_MAX_LENGTH) {
    findings.push({
      severity: 'warning',
      code: 'SEO_TITLE_TOO_LONG',
      message: `Title is too long (${title.length} characters)`,
      details: `Optimal title length is ${TITLE_MIN_LENGTH}-${TITLE_MAX_LENGTH} characters. Long titles may be truncated in search results.`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_SHORTEN_TITLE',
      message: `Shorten the title to ${TITLE_MAX_LENGTH} characters or less`,
      codeExample: '<title>Concise Page Title - Site</title>',
    });
  }

  // Generate findings for description
  if (description.value === null) {
    findings.push({
      severity: 'warning',
      code: 'SEO_MISSING_DESCRIPTION',
      message: 'Page is missing a meta description',
      details:
        'The meta description appears in search results and helps users understand page content.',
    });
    recommendations.push({
      priority: 'high',
      code: 'SEO_ADD_DESCRIPTION',
      message: 'Add a meta description tag to the page',
      codeExample:
        '<meta name="description" content="A compelling description of your page content that encourages users to click.">',
    });
  } else if (description.length < DESCRIPTION_MIN_LENGTH) {
    findings.push({
      severity: 'warning',
      code: 'SEO_DESCRIPTION_TOO_SHORT',
      message: `Meta description is too short (${description.length} characters)`,
      details: `Optimal description length is ${DESCRIPTION_MIN_LENGTH}-${DESCRIPTION_MAX_LENGTH} characters.`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_LENGTHEN_DESCRIPTION',
      message: `Expand the description to at least ${DESCRIPTION_MIN_LENGTH} characters`,
      codeExample:
        '<meta name="description" content="A more detailed description of your page content that fully explains what visitors will find and encourages them to click through from search results.">',
    });
  } else if (description.length > DESCRIPTION_MAX_LENGTH) {
    findings.push({
      severity: 'warning',
      code: 'SEO_DESCRIPTION_TOO_LONG',
      message: `Meta description is too long (${description.length} characters)`,
      details: `Optimal description length is ${DESCRIPTION_MIN_LENGTH}-${DESCRIPTION_MAX_LENGTH} characters. Long descriptions may be truncated.`,
    });
    recommendations.push({
      priority: 'low',
      code: 'SEO_SHORTEN_DESCRIPTION',
      message: `Consider shortening the description to ${DESCRIPTION_MAX_LENGTH} characters`,
      codeExample:
        '<meta name="description" content="A concise but informative description under 160 characters.">',
    });
  }

  return {
    title,
    description,
    keywords,
    robots,
    findings,
    recommendations,
  };
}
