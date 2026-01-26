/**
 * Content Clarity Analyzer (CONT-05)
 * Analyzes whether a website clearly communicates its purpose and value proposition.
 *
 * Checks:
 * - Value proposition clarity (does the page explain what the business does?)
 * - CTA visibility (are call-to-actions clear and prominent?)
 * - Business purpose communication (is there enough content to understand the offering?)
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result from content clarity analysis.
 */
export interface ContentClarityResult {
  /** Value proposition analysis */
  valueProposition: {
    /** Whether the page has a clear value proposition */
    hasClearValueProp: boolean;
    /** Main headline text (H1 or hero text) */
    mainHeadline: string | null;
    /** Whether the headline describes what the business does */
    headlineDescriptive: boolean;
    /** Tagline or subheadline if found */
    tagline: string | null;
  };
  /** Call-to-action analysis */
  cta: {
    /** Number of CTAs found */
    count: number;
    /** Whether CTAs have descriptive text */
    hasDescriptiveLabels: boolean;
    /** CTA labels found */
    labels: string[];
    /** Whether there's a primary/prominent CTA */
    hasPrimaryCta: boolean;
  };
  /** Business purpose clarity */
  businessClarity: {
    /** Whether the business purpose is clear from homepage */
    isPurposeClear: boolean;
    /** Words describing products/services found */
    serviceKeywords: string[];
    /** Descriptive content word count (excluding navigation, etc.) */
    descriptiveWordCount: number;
    /** Whether the page is image-heavy with little text */
    isImageHeavy: boolean;
  };
  /** Overall clarity score (0-100) */
  clarityScore: number;
  /** Findings from analysis */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Common CTA button text patterns (generic/non-descriptive).
 */
const GENERIC_CTA_PATTERNS = [
  /^click\s*here$/i,
  /^learn\s*more$/i,
  /^read\s*more$/i,
  /^more$/i,
  /^submit$/i,
  /^send$/i,
  /^go$/i,
  /^ok$/i,
  /^yes$/i,
  /^no$/i,
  /^next$/i,
  /^previous$/i,
  /^back$/i,
  /^continue$/i,
];

/**
 * Descriptive CTA patterns (good examples).
 */
const DESCRIPTIVE_CTA_PATTERNS = [
  /get\s*(a\s*)?(free\s*)?(quote|estimate|consultation)/i,
  /book\s*(a\s*)?(call|appointment|meeting|demo)/i,
  /schedule\s*(a\s*)?(call|appointment|meeting|demo)/i,
  /contact\s*(us|me|support)/i,
  /start\s*(your\s*)?(free\s*)?(trial|project)/i,
  /shop\s*(now|collection|products)/i,
  /view\s*(products|services|collection|portfolio|gallery)/i,
  /browse\s*(products|services|collection)/i,
  /explore\s*(our|the)?\s*/i,
  /request\s*(a\s*)?(demo|quote|info)/i,
  /sign\s*up/i,
  /subscribe/i,
  /download/i,
  /buy\s*(now)?/i,
  /add\s*to\s*cart/i,
  /order\s*(now)?/i,
];

/**
 * Service/product keywords that indicate business purpose.
 */
const SERVICE_KEYWORDS = [
  // General
  'services', 'products', 'solutions', 'offerings',
  // Specific industries
  'furniture', 'kitchen', 'bedroom', 'bathroom', 'living room', 'dining',
  'interior', 'design', 'custom', 'handcrafted', 'bespoke',
  'consulting', 'agency', 'development', 'marketing', 'software',
  'retail', 'wholesale', 'manufacturing', 'installation',
  'restaurant', 'cafe', 'hotel', 'hospitality',
  'healthcare', 'medical', 'dental', 'clinic',
  'legal', 'law', 'attorney', 'lawyer',
  'financial', 'accounting', 'insurance',
  'real estate', 'property', 'homes',
  'education', 'training', 'courses', 'school',
  'fitness', 'gym', 'wellness', 'spa',
  'automotive', 'repair', 'maintenance',
  'photography', 'video', 'media',
  'catering', 'events', 'wedding',
];

/**
 * Vague/ambiguous headline patterns that don't explain the business.
 */
const VAGUE_HEADLINE_PATTERNS = [
  /^welcome/i,
  /^home$/i,
  /^hello/i,
  /^we\s+are/i,
  /^discover$/i,
  /^explore$/i,
  /^experience/i,
  /^the\s+future/i,
  /^innovation/i,
  /^excellence/i,
  /^quality/i,
  /^passion/i,
  /^dream/i,
  /^life['\u2019]?s?\s+(too\s+)?short/i,  // Matches both ' (39) and ' (8217 - typographic apostrophe)
  /^where\s+\w+\s+meets/i,
  /^your\s+journey/i,
];

/**
 * Check if text is a descriptive headline (explains what business does).
 */
function isHeadlineDescriptive(headline: string): boolean {
  if (!headline || headline.length < 5) return false;

  // Normalize whitespace for pattern matching
  const normalizedHeadline = headline.replace(/\s+/g, ' ').trim();

  // Check for vague patterns
  for (const pattern of VAGUE_HEADLINE_PATTERNS) {
    if (pattern.test(normalizedHeadline)) return false;
  }

  // Check for service keywords
  const lowerHeadline = normalizedHeadline.toLowerCase();
  for (const keyword of SERVICE_KEYWORDS) {
    if (lowerHeadline.includes(keyword)) return true;
  }

  // Check if it has action words + nouns (likely descriptive)
  const hasActionVerb = /\b(provide|offer|deliver|create|build|design|make|sell|help|serve)\b/i.test(normalizedHeadline);
  const hasNoun = /\b(product|service|solution|client|customer|business|home|space|room)\b/i.test(normalizedHeadline);

  return hasActionVerb && hasNoun;
}

/**
 * Check if CTA label is descriptive.
 */
function isCtaDescriptive(label: string): boolean {
  if (!label || label.length < 2) return false;

  // Check if it matches generic patterns (bad)
  for (const pattern of GENERIC_CTA_PATTERNS) {
    if (pattern.test(label.trim())) return false;
  }

  // Check if it matches descriptive patterns (good)
  for (const pattern of DESCRIPTIVE_CTA_PATTERNS) {
    if (pattern.test(label.trim())) return true;
  }

  // Consider it descriptive if it's long enough and contains action words
  return label.length > 6 && /\b(get|book|schedule|contact|view|shop|start|request|explore)\b/i.test(label);
}

/**
 * Extract main content text (excluding navigation, footer, etc.).
 */
function extractMainContent($: CheerioAPI): string {
  // Clone to avoid modifying original
  const $clone = $.root().clone();

  // Remove non-content elements
  $clone.find('nav, header, footer, aside, script, style, noscript, .nav, .navigation, .menu, .footer, .header, .sidebar').remove();

  // Get text from main content areas
  const mainContent = $clone.find('main, article, .content, .main, [role="main"]').text();
  if (mainContent && mainContent.length > 50) {
    return mainContent;
  }

  // Fall back to body content
  return $clone.find('body').text() || '';
}

/**
 * Find service keywords in text.
 */
function findServiceKeywords(text: string): string[] {
  const lowerText = text.toLowerCase();
  const found: string[] = [];

  for (const keyword of SERVICE_KEYWORDS) {
    if (lowerText.includes(keyword) && !found.includes(keyword)) {
      found.push(keyword);
    }
  }

  return found;
}

/**
 * Analyze content clarity of a webpage.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Content clarity analysis result
 */
export function analyzeContentClarity($: CheerioAPI): ContentClarityResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // ============================================================================
  // Value Proposition Analysis
  // ============================================================================

  // Get main headline (H1)
  const h1Elements = $('h1');
  let mainHeadline: string | null = null;
  let headlineDescriptive = false;

  if (h1Elements.length > 0) {
    // Normalize whitespace (remove newlines, collapse multiple spaces)
    mainHeadline = h1Elements.first().text().replace(/\s+/g, ' ').trim();
    headlineDescriptive = isHeadlineDescriptive(mainHeadline);
  }

  // Look for tagline (common patterns)
  let tagline: string | null = null;
  const taglineSelectors = [
    '.tagline', '.slogan', '.subtitle', '.hero-subtitle',
    '.hero p', '.banner p', 'header p', '.intro p',
    'h1 + p', '.hero-text', '.lead',
  ];

  for (const selector of taglineSelectors) {
    const el = $(selector).first();
    if (el.length > 0) {
      const text = el.text().trim();
      if (text.length > 10 && text.length < 200) {
        tagline = text;
        break;
      }
    }
  }

  // Determine if value proposition is clear
  const hasClearValueProp = headlineDescriptive || (tagline !== null && tagline.length > 20);

  if (!hasClearValueProp) {
    findings.push({
      severity: 'warning',
      code: 'CONTENT_UNCLEAR_VALUE_PROP',
      message: 'Homepage does not clearly communicate what the business offers',
      details: mainHeadline
        ? `The headline "${mainHeadline.substring(0, 50)}..." is vague and doesn't explain your products or services.`
        : 'No clear headline found that explains what your business does.',
    });

    recommendations.push({
      priority: 'high',
      code: 'CONTENT_ADD_VALUE_PROP',
      message: 'Add a clear value proposition headline',
      codeExample: `<!-- Good examples -->
<h1>Custom Handcrafted Furniture for Your Home</h1>
<h1>Premium Kitchen & Bathroom Design Services</h1>
<h1>Transform Your Space with Bespoke Interior Solutions</h1>

<!-- Avoid vague headlines like -->
<h1>Welcome to Our World</h1>
<h1>Life's Too Short for Ordinary</h1>`,
    });
  }

  // ============================================================================
  // CTA Analysis
  // ============================================================================

  // Find CTAs (buttons, prominent links)
  const ctaSelectors = [
    'a.btn', 'a.button', 'a.cta', 'button', '.btn', '.button', '.cta',
    'a[class*="btn"]', 'a[class*="button"]', 'a[class*="cta"]',
    '.hero a', '.banner a', 'header a:not(nav a)',
  ];

  const ctaLabels: string[] = [];
  const ctaElements = $(ctaSelectors.join(', '));

  ctaElements.each((_, el) => {
    const text = $(el).text().trim();
    if (text && text.length > 1 && text.length < 50) {
      // Avoid duplicates and navigation items
      if (!ctaLabels.includes(text) && !/^(home|about|contact|blog|news|faq)$/i.test(text)) {
        ctaLabels.push(text);
      }
    }
  });

  // Analyze CTA quality
  const descriptiveCtaCount = ctaLabels.filter(isCtaDescriptive).length;
  const hasDescriptiveLabels = descriptiveCtaCount > 0;
  const hasPrimaryCta = ctaLabels.some(label =>
    /\b(get|book|schedule|contact|shop|buy|order|request|start)\b/i.test(label)
  );

  if (ctaLabels.length === 0) {
    findings.push({
      severity: 'warning',
      code: 'CONTENT_NO_CTA',
      message: 'No clear call-to-action buttons found on homepage',
      details: 'Visitors may not know what action to take next. Add prominent CTAs to guide users.',
    });

    recommendations.push({
      priority: 'high',
      code: 'CONTENT_ADD_CTA',
      message: 'Add clear call-to-action buttons',
      codeExample: `<a href="/contact" class="btn btn-primary">Get a Free Quote</a>
<a href="/book" class="btn btn-secondary">Book a Consultation</a>
<a href="/products" class="btn">View Our Collection</a>`,
    });
  } else if (!hasDescriptiveLabels) {
    findings.push({
      severity: 'info',
      code: 'CONTENT_GENERIC_CTA',
      message: 'Call-to-action buttons use generic text',
      details: `Found CTAs: ${ctaLabels.slice(0, 5).join(', ')}. Consider using more descriptive action-oriented text.`,
    });
  }

  // ============================================================================
  // Business Purpose Clarity
  // ============================================================================

  // Extract and analyze main content
  const mainContent = extractMainContent($);
  const contentWords = mainContent.split(/\s+/).filter(w => w.length > 2);
  const descriptiveWordCount = contentWords.length;

  // Find service keywords in main content (not navigation)
  const serviceKeywords = findServiceKeywords(mainContent);

  // Check if page is image-heavy with little text
  const imageCount = $('img').length;
  const isImageHeavy = imageCount > 5 && descriptiveWordCount < 150;

  // Determine if business purpose is clear
  // IMPORTANT: The main headline must be descriptive, not just navigation keywords
  // A vague headline like "Life's too short for ordinary design" fails even if
  // navigation contains service words like "kitchens" or "bedrooms"
  const isPurposeClear = headlineDescriptive && (
    serviceKeywords.length >= 2 || descriptiveWordCount > 200
  );

  // Also flag if headline is vague but nav has keywords (common problem)
  const hasVagueHeadlineWithNavKeywords = !headlineDescriptive && serviceKeywords.length >= 2;

  if (!isPurposeClear) {
    const detailMessage = hasVagueHeadlineWithNavKeywords
      ? `While the navigation mentions products/services (${serviceKeywords.slice(0, 3).join(', ')}), the main headline "${mainHeadline?.substring(0, 40)}..." is vague. Visitors shouldn't have to read navigation to understand what you do.`
      : isImageHeavy
        ? `Page is image-heavy (${imageCount} images) with minimal descriptive text (${descriptiveWordCount} words). Visitors may not understand your offerings.`
        : `Found only ${serviceKeywords.length} service-related keywords. Consider adding more descriptive content about your products or services.`;

    findings.push({
      severity: 'warning',
      code: 'CONTENT_UNCLEAR_PURPOSE',
      message: 'Homepage content is ambiguous about what the business does',
      details: detailMessage,
    });

    recommendations.push({
      priority: 'high',
      code: 'CONTENT_CLARIFY_PURPOSE',
      message: 'Add descriptive content about your products/services',
      codeExample: `<!-- Add a clear "What We Do" or "Our Services" section -->
<section class="services">
  <h2>What We Offer</h2>
  <p>We specialize in custom-designed furniture including
     kitchens, bedrooms, bathrooms, and living spaces.
     Each piece is handcrafted to your specifications.</p>
</section>`,
    });
  }

  if (isImageHeavy && descriptiveWordCount < 100) {
    findings.push({
      severity: 'info',
      code: 'CONTENT_IMAGE_HEAVY',
      message: 'Homepage relies heavily on images with minimal text',
      details: 'While visuals are important, search engines and some users need text to understand your business. Consider adding descriptive captions or text overlays.',
    });
  }

  // ============================================================================
  // Calculate Clarity Score
  // ============================================================================

  let clarityScore = 100;

  // Deductions - main headline is the most important factor
  if (!headlineDescriptive && mainHeadline) {
    // Vague headline is a significant issue - visitors won't understand at first glance
    clarityScore -= 30;
  }
  if (!hasClearValueProp) clarityScore -= 15;
  if (ctaLabels.length === 0) clarityScore -= 20;
  if (!hasDescriptiveLabels && ctaLabels.length > 0) clarityScore -= 10;
  if (!isPurposeClear) clarityScore -= 15;
  if (isImageHeavy) clarityScore -= 10;
  if (descriptiveWordCount < 100) clarityScore -= 10;

  // Bonus deduction if has vague headline but nav has keywords (misleading situation)
  if (hasVagueHeadlineWithNavKeywords) clarityScore -= 10;

  clarityScore = Math.max(0, clarityScore);

  return {
    valueProposition: {
      hasClearValueProp,
      mainHeadline,
      headlineDescriptive,
      tagline,
    },
    cta: {
      count: ctaLabels.length,
      hasDescriptiveLabels,
      labels: ctaLabels.slice(0, 10), // Limit to first 10
      hasPrimaryCta,
    },
    businessClarity: {
      isPurposeClear,
      serviceKeywords,
      descriptiveWordCount,
      isImageHeavy,
    },
    clarityScore,
    findings,
    recommendations,
  };
}
