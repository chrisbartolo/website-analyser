/**
 * HTML structure analyzer for best practices.
 * Implements BEST-01: Validate HTML structure (doctype, deprecated tags).
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { HtmlStructureData } from '../../types/analysis.js';

export interface HtmlStructureResult {
  htmlStructure: HtmlStructureData;
  findings: Finding[];
  recommendations: Recommendation[];
}

/**
 * Obsolete HTML tags per HTML5 spec.
 * These tags are deprecated and should not be used.
 */
const OBSOLETE_TAGS = [
  'acronym',    // use <abbr>
  'applet',     // use <embed> or <object>
  'basefont',   // use CSS
  'bgsound',    // use <audio>
  'big',        // use CSS
  'blink',      // use CSS animations
  'center',     // use CSS
  'dir',        // use <ul>
  'font',       // use CSS
  'frame',      // obsolete
  'frameset',   // obsolete
  'isindex',    // use <form> and <input>
  'keygen',     // removed from spec
  'listing',    // use <pre>
  'marquee',    // use CSS animations
  'menuitem',   // removed from spec
  'multicol',   // never standardized
  'nextid',     // obsolete
  'nobr',       // use CSS white-space
  'noembed',    // obsolete
  'noframes',   // obsolete
  'plaintext',  // use <pre>
  'spacer',     // use CSS
  'strike',     // use <del> or <s>
  'tt',         // use <code> or CSS
  'xmp',        // use <pre>
];

/**
 * Deprecated HTML attributes that should be replaced with CSS.
 */
const DEPRECATED_ATTRIBUTES: Record<string, string[]> = {
  align: ['img', 'table', 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th', 'tr'],
  bgcolor: ['body', 'table', 'td', 'th', 'tr'],
  border: ['img', 'table'],
  cellpadding: ['table'],
  cellspacing: ['table'],
  height: ['td', 'th'], // (height on img is OK)
  hspace: ['img'],
  vspace: ['img'],
  width: ['td', 'th', 'table'], // (width on img is OK for CLS)
  valign: ['td', 'th', 'tr'],
};

/**
 * Analyze HTML structure for best practices compliance.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns HTML structure analysis result
 */
export function analyzeHtmlStructure($: CheerioAPI): HtmlStructureResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  const html = $.html();

  // Check for DOCTYPE
  const hasDoctype = /<!doctype\s+html/i.test(html);
  const doctypeValid = hasDoctype && /^<!doctype\s+html>/i.test(html.trim());

  if (!hasDoctype) {
    findings.push({
      severity: 'error',
      code: 'BEST_NO_DOCTYPE',
      message: 'Missing HTML5 DOCTYPE declaration',
      details: 'Document should start with <!DOCTYPE html> for standards mode.',
    });
    recommendations.push({
      priority: 'high',
      code: 'BEST_ADD_DOCTYPE',
      message: 'Add HTML5 DOCTYPE at the beginning of the document',
      codeExample: '<!DOCTYPE html>\n<html lang="en">\n  <head>...</head>\n  <body>...</body>\n</html>',
    });
  } else if (!doctypeValid) {
    findings.push({
      severity: 'warning',
      code: 'BEST_INVALID_DOCTYPE',
      message: 'DOCTYPE declaration is not standard HTML5',
      details: 'Use simple <!DOCTYPE html> declaration for HTML5.',
    });
  }

  // Check for obsolete tags
  const obsoleteTags: string[] = [];
  for (const tag of OBSOLETE_TAGS) {
    if ($(tag).length > 0) {
      obsoleteTags.push(tag);
    }
  }

  if (obsoleteTags.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'BEST_OBSOLETE_TAGS',
      message: `Found ${obsoleteTags.length} obsolete HTML tag(s)`,
      details: `Obsolete tags: ${obsoleteTags.join(', ')}. Replace with modern HTML5/CSS equivalents.`,
    });
    recommendations.push({
      priority: 'medium',
      code: 'BEST_REPLACE_OBSOLETE_TAGS',
      message: 'Replace obsolete tags with modern HTML5 or CSS',
      codeExample: `<!-- Instead of <center> -->
<div style="text-align: center">...</div>

<!-- Instead of <font> -->
<span style="font-family: Arial; color: blue">...</span>

<!-- Instead of <strike> -->
<del>deleted text</del> or <s>no longer accurate</s>`,
    });
  }

  // Check for deprecated attributes
  const deprecatedAttributes: string[] = [];
  for (const [attr, tags] of Object.entries(DEPRECATED_ATTRIBUTES)) {
    for (const tag of tags) {
      const elements = $(`${tag}[${attr}]`);
      if (elements.length > 0) {
        deprecatedAttributes.push(`${attr} on <${tag}>`);
      }
    }
  }

  if (deprecatedAttributes.length > 0) {
    findings.push({
      severity: 'info',
      code: 'BEST_DEPRECATED_ATTRIBUTES',
      message: `Found ${deprecatedAttributes.length} deprecated attribute usage(s)`,
      details: `Deprecated: ${deprecatedAttributes.slice(0, 5).join(', ')}${deprecatedAttributes.length > 5 ? '...' : ''}. Use CSS for styling instead.`,
    });
    recommendations.push({
      priority: 'low',
      code: 'BEST_USE_CSS_INSTEAD',
      message: 'Replace deprecated HTML attributes with CSS',
      codeExample: `<!-- Instead of: -->
<table border="1" cellpadding="10">

<!-- Use CSS: -->
<style>
  table { border: 1px solid black; }
  td, th { padding: 10px; }
</style>
<table>`,
    });
  }

  // Check for html lang attribute
  const htmlLang = $('html').attr('lang');
  if (!htmlLang) {
    findings.push({
      severity: 'warning',
      code: 'BEST_NO_LANG_ATTR',
      message: 'HTML element missing lang attribute',
      details: 'The lang attribute helps screen readers and search engines understand the page language.',
    });
    recommendations.push({
      priority: 'medium',
      code: 'BEST_ADD_LANG_ATTR',
      message: 'Add lang attribute to <html> element',
      codeExample: '<html lang="en">',
    });
  }

  return {
    htmlStructure: {
      hasDoctype,
      doctypeValid,
      obsoleteTags,
      deprecatedAttributes,
    },
    findings,
    recommendations,
  };
}
