/**
 * Heading hierarchy analyzer for content architecture.
 * Validates logical H1-H6 flow, detects skipped levels and empty headings.
 * CONT-03: Heading hierarchy validation
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Individual heading entry.
 */
export interface HeadingEntry {
  level: number;
  text: string;
  tagName: string;
}

/**
 * Information about a skipped heading level.
 */
export interface SkippedLevel {
  /** The heading level we came from */
  from: number;
  /** The heading level we jumped to */
  to: number;
  /** Human-readable description */
  description: string;
}

/**
 * Result of heading hierarchy analysis.
 */
export interface HeadingHierarchyResult {
  /** Whether the heading hierarchy follows logical flow */
  hasLogicalFlow: boolean;
  /** Total number of headings on the page */
  totalHeadings: number;
  /** H1 count */
  h1Count: number;
  /** Skipped level details */
  skippedLevels: SkippedLevel[];
  /** Number of empty headings */
  emptyHeadingCount: number;
  /** All heading entries in document order */
  headings: HeadingEntry[];
  /** Findings based on hierarchy analysis */
  findings: Finding[];
  /** Recommendations for improving hierarchy */
  recommendations: Recommendation[];
}

/**
 * Validates heading hierarchy and detects skipped levels.
 *
 * @param headings - Array of heading entries in document order
 * @returns Object with isValid flag and skipped level details
 */
function validateHierarchy(headings: HeadingEntry[]): {
  isValid: boolean;
  skippedLevels: SkippedLevel[];
} {
  const skippedLevels: SkippedLevel[] = [];

  if (headings.length === 0) {
    return { isValid: true, skippedLevels: [] };
  }

  let lastLevel = 0;

  for (const heading of headings) {
    // Check if we skipped levels when going deeper
    if (heading.level > lastLevel + 1 && lastLevel !== 0) {
      skippedLevels.push({
        from: lastLevel,
        to: heading.level,
        description: `H${lastLevel} -> H${heading.level} (skipped H${lastLevel + 1})`,
      });
    }
    lastLevel = heading.level;
  }

  return {
    isValid: skippedLevels.length === 0,
    skippedLevels,
  };
}

/**
 * Generates findings based on heading hierarchy analysis.
 */
function generateFindings(
  h1Count: number,
  emptyCount: number,
  skippedLevels: SkippedLevel[]
): Finding[] {
  const findings: Finding[] = [];

  // Check H1 count
  if (h1Count === 0) {
    findings.push({
      severity: 'error',
      code: 'CONT_NO_H1',
      message: 'Page has no H1 heading',
      details:
        'Every page should have exactly one H1 heading that describes the main content.',
    });
  } else if (h1Count > 1) {
    findings.push({
      severity: 'warning',
      code: 'CONT_MULTIPLE_H1',
      message: `Page has ${h1Count} H1 headings`,
      details:
        'Best practice is to have exactly one H1 per page to clearly indicate the main topic.',
    });
  }

  // Check for skipped levels
  if (skippedLevels.length > 0) {
    const skippedDescriptions = skippedLevels.map((s) => s.description).join(', ');
    findings.push({
      severity: 'warning',
      code: 'CONT_HEADING_SKIP',
      message: `Heading hierarchy skips ${skippedLevels.length} level(s)`,
      details: `Skipped levels: ${skippedDescriptions}. Headings should follow a logical order (H1 -> H2 -> H3) without skipping.`,
    });
  }

  // Check for empty headings
  if (emptyCount > 0) {
    findings.push({
      severity: 'warning',
      code: 'CONT_EMPTY_HEADING',
      message: `Found ${emptyCount} empty heading${emptyCount === 1 ? '' : 's'}`,
      details:
        'Headings should contain descriptive text for accessibility and SEO. Empty headings confuse screen readers and search engines.',
    });
  }

  return findings;
}

/**
 * Generates recommendations based on heading hierarchy issues.
 */
function generateRecommendations(
  h1Count: number,
  emptyCount: number,
  skippedLevels: SkippedLevel[]
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  if (h1Count === 0) {
    recommendations.push({
      priority: 'high',
      code: 'CONT_ADD_H1',
      message: 'Add a single H1 heading to the page',
      codeExample: `<!-- H1 should describe the main content of the page -->
<h1>Your Main Page Title</h1>`,
    });
  } else if (h1Count > 1) {
    recommendations.push({
      priority: 'medium',
      code: 'CONT_SINGLE_H1',
      message: 'Use only one H1 heading per page',
      codeExample: `<!-- Keep only the primary heading as H1 -->
<h1>Main Page Title</h1>

<!-- Change secondary H1s to H2 or appropriate level -->
<h2>Section Title</h2>`,
    });
  }

  if (skippedLevels.length > 0) {
    recommendations.push({
      priority: 'medium',
      code: 'CONT_FIX_HIERARCHY',
      message: 'Fix heading hierarchy to follow logical order',
      codeExample: `<!-- Correct hierarchy -->
<h1>Page Title</h1>
  <h2>Section</h2>
    <h3>Subsection</h3>
      <h4>Detail</h4>

<!-- Avoid skipping levels -->
<!-- BAD: <h1>Title</h1> followed by <h3>Section</h3> -->
<!-- GOOD: <h1>Title</h1> followed by <h2>Section</h2> -->`,
    });
  }

  if (emptyCount > 0) {
    recommendations.push({
      priority: 'medium',
      code: 'CONT_FILL_HEADINGS',
      message: 'Add descriptive text to empty headings or remove them',
      codeExample: `<!-- Headings should have meaningful content -->
<h2>Descriptive Section Title</h2>

<!-- If heading is decorative, use CSS instead -->
<div class="section-divider" role="presentation"></div>`,
    });
  }

  return recommendations;
}

/**
 * Analyzes heading hierarchy in an HTML document.
 * Checks for logical H1-H6 flow, skipped levels, and empty headings.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Heading hierarchy analysis result
 */
export function analyzeHeadingHierarchy($: CheerioAPI): HeadingHierarchyResult {
  const headings: HeadingEntry[] = [];
  let emptyHeadingCount = 0;
  let h1Count = 0;

  // Collect all headings in document order
  $('h1, h2, h3, h4, h5, h6').each((_index, element) => {
    const tagName = $(element).prop('tagName')?.toUpperCase() || '';
    const level = parseInt(tagName.charAt(1), 10);
    const text = $(element).text().trim();

    // Track empty headings
    if (text.length === 0) {
      emptyHeadingCount++;
    }

    // Track H1 count
    if (level === 1) {
      h1Count++;
    }

    headings.push({
      level,
      text,
      tagName,
    });
  });

  // Validate hierarchy
  const { isValid: hasLogicalFlow, skippedLevels } = validateHierarchy(headings);

  // Generate findings and recommendations
  const findings = generateFindings(h1Count, emptyHeadingCount, skippedLevels);
  const recommendations = generateRecommendations(
    h1Count,
    emptyHeadingCount,
    skippedLevels
  );

  return {
    hasLogicalFlow,
    totalHeadings: headings.length,
    h1Count,
    skippedLevels,
    emptyHeadingCount,
    headings,
    findings,
    recommendations,
  };
}
