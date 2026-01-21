/**
 * SEO-08: Structured data (JSON-LD) analyzer.
 * Extracts and validates JSON-LD structured data for rich search results.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result of structured data analysis.
 */
export interface StructuredDataResult {
  /** Whether any structured data was found */
  found: boolean;
  /** Parsed JSON-LD blocks (or raw strings if parse failed) */
  jsonLdBlocks: unknown[];
  /** Schema.org @type values found across all blocks */
  types: string[];
  /** Parse errors encountered */
  parseErrors: string[];
  /** Issues discovered during analysis */
  findings: Finding[];
  /** Suggested improvements */
  recommendations: Recommendation[];
}

/**
 * Extract @type values from a JSON-LD object, handling @graph arrays.
 * @param data - Parsed JSON-LD data
 * @returns Array of @type values found
 */
function extractTypes(data: unknown): string[] {
  const types: string[] = [];

  if (!data || typeof data !== 'object') {
    return types;
  }

  const obj = data as Record<string, unknown>;

  // Handle @graph arrays (multiple schemas in one block)
  if (Array.isArray(obj['@graph'])) {
    for (const item of obj['@graph']) {
      types.push(...extractTypes(item));
    }
  }

  // Extract @type (can be string or array)
  if (obj['@type']) {
    if (Array.isArray(obj['@type'])) {
      types.push(...(obj['@type'] as string[]));
    } else if (typeof obj['@type'] === 'string') {
      types.push(obj['@type']);
    }
  }

  return types;
}

/**
 * Analyze structured data (JSON-LD) on the page.
 * @param $ - Cheerio instance with loaded HTML
 * @returns Structured data analysis result with findings and recommendations
 */
export function analyzeStructuredData($: CheerioAPI): StructuredDataResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const jsonLdBlocks: unknown[] = [];
  const parseErrors: string[] = [];
  const allTypes: string[] = [];

  // Find all JSON-LD script tags
  const scripts = $('script[type="application/ld+json"]');

  scripts.each((index, element) => {
    const content = $(element).html();
    if (!content) return;

    try {
      const parsed = JSON.parse(content);
      jsonLdBlocks.push(parsed);

      // Extract types from this block
      const types = extractTypes(parsed);
      allTypes.push(...types);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown parse error';
      parseErrors.push(`Block ${index + 1}: ${errorMessage}`);
      // Store raw content for debugging
      jsonLdBlocks.push(content);
    }
  });

  const found = jsonLdBlocks.length > 0;

  // Generate findings
  if (!found) {
    findings.push({
      severity: 'info',
      code: 'SEO_NO_STRUCTURED_DATA',
      message: 'No structured data (JSON-LD) found on the page',
      details: 'Adding structured data helps search engines understand your content and can enable rich search results.',
    });
  } else {
    if (parseErrors.length > 0) {
      findings.push({
        severity: 'error',
        code: 'SEO_STRUCTURED_DATA_PARSE_ERROR',
        message: `${parseErrors.length} JSON-LD block(s) failed to parse`,
        details: parseErrors.join('; '),
      });
    }

    const validBlocks = jsonLdBlocks.length - parseErrors.length;
    if (validBlocks > 0) {
      findings.push({
        severity: 'info',
        code: 'SEO_STRUCTURED_DATA_FOUND',
        message: `Found ${validBlocks} valid JSON-LD block(s) with types: ${allTypes.length > 0 ? allTypes.join(', ') : 'none detected'}`,
      });
    }
  }

  // Generate recommendations
  if (!found) {
    recommendations.push({
      priority: 'medium',
      code: 'SEO_ADD_STRUCTURED_DATA',
      message: 'Add JSON-LD structured data to enable rich search results',
      codeExample: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Your Company Name",
  "url": "https://www.example.com",
  "logo": "https://www.example.com/logo.png",
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-800-555-1234",
    "contactType": "customer service"
  }
}
</script>`,
    });
  } else if (parseErrors.length > 0) {
    recommendations.push({
      priority: 'high',
      code: 'SEO_FIX_STRUCTURED_DATA',
      message: 'Fix JSON-LD syntax errors to ensure structured data is readable',
      codeExample: `Validate your JSON-LD at: https://validator.schema.org/
Common issues:
- Missing or extra commas
- Unescaped quotes in strings
- Invalid JSON syntax`,
    });
  }

  // Deduplicate types
  const uniqueTypes = [...new Set(allTypes)];

  return {
    found,
    jsonLdBlocks,
    types: uniqueTypes,
    parseErrors,
    findings,
    recommendations,
  };
}
