/**
 * Heading structure analyzer for SEO analysis.
 * Validates H1-H6 hierarchy and heading best practices.
 * SEO-03: Heading structure analysis
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Individual heading entry in the hierarchy.
 */
export interface HeadingEntry {
  level: number;
  text: string;
}

/**
 * Result of heading structure analysis.
 */
export interface HeadingAnalysisResult {
  /** Number of H1 headings on the page */
  h1Count: number;
  /** Text content of all H1 headings */
  h1Text: string[];
  /** All headings in document order (e.g., ["H1: Title", "H2: Section"]) */
  hierarchy: string[];
  /** Whether the heading hierarchy follows proper nesting (no skipped levels) */
  hasProperHierarchy: boolean;
  /** Analysis findings */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Check if heading levels follow proper hierarchy (no skipped levels).
 * E.g., H1 -> H3 without H2 is improper.
 */
function validateHierarchy(headings: HeadingEntry[]): {
  isValid: boolean;
  skippedLevels: Array<{ from: number; to: number }>;
} {
  const skippedLevels: Array<{ from: number; to: number }> = [];

  if (headings.length === 0) {
    return { isValid: true, skippedLevels: [] };
  }

  // Track the highest level we've seen (1 is highest, 6 is lowest)
  let lastLevel = 0;

  for (const heading of headings) {
    // If this heading is deeper than last, check if we skipped levels
    if (heading.level > lastLevel + 1 && lastLevel !== 0) {
      skippedLevels.push({ from: lastLevel, to: heading.level });
    }
    lastLevel = heading.level;
  }

  return {
    isValid: skippedLevels.length === 0,
    skippedLevels,
  };
}

/**
 * Analyze heading structure in an HTML document.
 * Checks for single H1, proper hierarchy, and generates findings.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Heading analysis result with findings and recommendations
 */
export function analyzeHeadings($: CheerioAPI): HeadingAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Collect all headings
  const headings: HeadingEntry[] = [];
  const h1Text: string[] = [];
  const hierarchy: string[] = [];

  $('h1, h2, h3, h4, h5, h6').each((_index, element) => {
    const tagName = $(element).prop('tagName')?.toUpperCase() || '';
    const level = parseInt(tagName.charAt(1), 10);
    const text = $(element).text().trim();

    headings.push({ level, text });
    hierarchy.push(`${tagName}: ${text}`);

    if (level === 1) {
      h1Text.push(text);
    }
  });

  const h1Count = h1Text.length;

  // Validate H1 count
  if (h1Count === 0) {
    findings.push({
      severity: 'error',
      code: 'SEO_MISSING_H1',
      message: 'Page is missing an H1 heading',
      details:
        'Every page should have exactly one H1 heading that describes the main topic of the page.',
    });
    recommendations.push({
      priority: 'high',
      code: 'SEO_ADD_H1',
      message: 'Add a single H1 heading to the page',
      codeExample: '<h1>Your Main Page Title</h1>',
    });
  } else if (h1Count > 1) {
    findings.push({
      severity: 'warning',
      code: 'SEO_MULTIPLE_H1',
      message: `Page has ${h1Count} H1 headings`,
      details: `Found H1s: ${h1Text.map((t) => `"${t}"`).join(', ')}. Best practice is to have exactly one H1 per page.`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_SINGLE_H1',
      message: 'Use only one H1 heading per page',
      codeExample: `<!-- Keep only the main heading as H1 -->
<h1>Main Page Title</h1>
<!-- Change other H1s to H2 or appropriate level -->
<h2>Secondary Section</h2>`,
    });
  }

  // Validate hierarchy
  const hierarchyValidation = validateHierarchy(headings);
  const hasProperHierarchy = hierarchyValidation.isValid;

  if (!hasProperHierarchy) {
    const skips = hierarchyValidation.skippedLevels
      .map((s) => `H${s.from} -> H${s.to}`)
      .join(', ');

    findings.push({
      severity: 'warning',
      code: 'SEO_HEADING_HIERARCHY_VIOLATION',
      message: 'Heading hierarchy skips levels',
      details: `Skipped levels: ${skips}. Headings should follow a logical order (H1 -> H2 -> H3) without skipping.`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_FIX_HEADING_HIERARCHY',
      message: 'Ensure heading hierarchy does not skip levels',
      codeExample: `<!-- Correct hierarchy -->
<h1>Page Title</h1>
  <h2>Section</h2>
    <h3>Subsection</h3>

<!-- Avoid skipping levels like this -->
<h1>Page Title</h1>
  <h3>Subsection</h3> <!-- Missing H2! -->`,
    });
  }

  // Check for empty headings
  const emptyHeadings = headings.filter((h) => h.text.length === 0);
  if (emptyHeadings.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'SEO_EMPTY_HEADINGS',
      message: `Found ${emptyHeadings.length} empty heading(s)`,
      details:
        'Headings should contain descriptive text for accessibility and SEO.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'SEO_FILL_EMPTY_HEADINGS',
      message: 'Add descriptive text to all headings or remove empty ones',
      codeExample: '<h2>Descriptive Section Title</h2>',
    });
  }

  return {
    h1Count,
    h1Text,
    hierarchy,
    hasProperHierarchy,
    findings,
    recommendations,
  };
}
