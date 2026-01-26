/**
 * AI-Powered Content Clarity Analyzer
 * Uses Claude to intelligently analyze whether a website clearly communicates
 * its purpose and value proposition.
 *
 * This is more accurate than pattern-based analysis as it understands context.
 * Falls back to pattern-based analysis if API key is not available.
 */

import Anthropic from '@anthropic-ai/sdk';
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * AI clarity analysis result structure.
 */
export interface AIClarityResult {
  /** Whether AI analysis was used (false = fallback to pattern-based) */
  usedAI: boolean;
  /** Value proposition analysis */
  valueProposition: {
    /** Whether the page has a clear value proposition */
    hasClearValueProp: boolean;
    /** Main headline text */
    mainHeadline: string | null;
    /** Whether the headline describes what the business does */
    headlineDescriptive: boolean;
    /** AI explanation of why headline is/isn't descriptive */
    headlineAnalysis: string;
    /** Tagline if found */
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
    /** AI analysis of CTA quality */
    ctaAnalysis: string;
  };
  /** Business purpose clarity */
  businessClarity: {
    /** Whether the business purpose is clear from homepage */
    isPurposeClear: boolean;
    /** What the AI thinks the business might be (if determinable) */
    inferredBusiness: string | null;
    /** Confidence level in the inference */
    confidence: 'high' | 'medium' | 'low' | 'unclear';
    /** AI explanation */
    purposeAnalysis: string;
    /** Whether the page is image-heavy with little text */
    isImageHeavy: boolean;
  };
  /** Overall clarity score (0-100) */
  clarityScore: number;
  /** AI-generated findings */
  findings: Finding[];
  /** AI-generated recommendations */
  recommendations: Recommendation[];
}

/**
 * Extract page content for AI analysis.
 */
function extractPageContentForAI($: CheerioAPI): {
  headline: string | null;
  tagline: string | null;
  ctaLabels: string[];
  mainContent: string;
  imageCount: number;
  metaDescription: string | null;
} {
  // Get main headline (H1)
  const h1Elements = $('h1');
  const headline = h1Elements.length > 0
    ? h1Elements.first().text().replace(/\s+/g, ' ').trim()
    : null;

  // Look for tagline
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

  // Find CTAs
  const ctaSelectors = [
    'a.btn', 'a.button', 'a.cta', 'button', '.btn', '.button', '.cta',
    'a[class*="btn"]', 'a[class*="button"]', 'a[class*="cta"]',
    '.hero a', '.banner a', 'header a:not(nav a)',
  ];
  const ctaLabels: string[] = [];
  $(ctaSelectors.join(', ')).each((_, el) => {
    const text = $(el).text().trim();
    if (text && text.length > 1 && text.length < 50) {
      if (!ctaLabels.includes(text) && !/^(home|about|contact|blog|news|faq)$/i.test(text)) {
        ctaLabels.push(text);
      }
    }
  });

  // Extract main content (excluding nav, footer, etc.)
  const $clone = $.root().clone();
  $clone.find('nav, header, footer, aside, script, style, noscript, .nav, .navigation, .menu, .footer, .header, .sidebar').remove();
  const mainContentEl = $clone.find('main, article, .content, .main, [role="main"]');
  let mainContent = mainContentEl.length > 0 ? mainContentEl.text() : $clone.find('body').text() || '';
  mainContent = mainContent.replace(/\s+/g, ' ').trim().substring(0, 2000); // Limit for API

  // Count images
  const imageCount = $('img').length;

  // Get meta description
  const metaDescription = $('meta[name="description"]').attr('content') || null;

  return { headline, tagline, ctaLabels, mainContent, imageCount, metaDescription };
}

/**
 * Analyze content clarity using Claude AI.
 */
export async function analyzeContentClarityWithAI($: CheerioAPI): Promise<AIClarityResult | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return null; // Caller should fall back to pattern-based analysis
  }

  const pageContent = extractPageContentForAI($);
  const client = new Anthropic({ apiKey });

  const prompt = `You are analyzing a website homepage to determine if it clearly communicates what the business does.

PAGE CONTENT:
- Main Headline (H1): ${pageContent.headline || '(none found)'}
- Tagline/Subtitle: ${pageContent.tagline || '(none found)'}
- Meta Description: ${pageContent.metaDescription || '(none found)'}
- CTA Button Labels: ${pageContent.ctaLabels.length > 0 ? pageContent.ctaLabels.join(', ') : '(none found)'}
- Image Count: ${pageContent.imageCount}
- Main Content Sample: ${pageContent.mainContent.substring(0, 1000)}...

ANALYZE and respond with a JSON object:

{
  "headlineAnalysis": {
    "isDescriptive": true/false,
    "explanation": "Brief explanation of why the headline does/doesn't explain the business",
    "problem": "If not descriptive, what's wrong with it (e.g., 'too vague', 'inspirational but uninformative', 'no headline found')"
  },
  "businessPurpose": {
    "isPurposeClear": true/false,
    "inferredBusiness": "What you THINK the business might be, or null if truly unclear",
    "confidence": "high/medium/low/unclear",
    "explanation": "Explain what clues (if any) help identify the business, or why it's unclear"
  },
  "ctaAnalysis": {
    "hasDescriptiveCtas": true/false,
    "hasPrimaryCta": true/false,
    "explanation": "Brief analysis of CTA quality and visibility"
  },
  "isImageHeavy": true/false,
  "clarityScore": 0-100,
  "keyIssues": ["List of main clarity problems"],
  "recommendations": ["List of specific improvements"]
}

IMPORTANT GUIDELINES:
1. A headline like "Welcome", "Discover", "Experience the difference", "Life's too short for ordinary" is NOT descriptive - it doesn't explain what the business sells or does.
2. A descriptive headline clearly states what product/service is offered, e.g., "Custom Handcrafted Furniture", "Premium Kitchen Design Services".
3. If you can only GUESS what the business does based on vague clues, that's a clarity problem.
4. If CTAs say generic things like "Learn More", "Click Here", "Explore", they're not descriptive.
5. Descriptive CTAs tell users exactly what action they're taking: "Get a Free Quote", "Book a Consultation", "View Our Furniture Collection".
6. Image-heavy pages with minimal text are a clarity concern - visitors can't easily understand the offering.

Return ONLY the JSON object, no other text.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from response');
    }

    const aiResult = JSON.parse(jsonMatch[0]) as {
      headlineAnalysis: {
        isDescriptive: boolean;
        explanation: string;
        problem?: string;
      };
      businessPurpose: {
        isPurposeClear: boolean;
        inferredBusiness: string | null;
        confidence: 'high' | 'medium' | 'low' | 'unclear';
        explanation: string;
      };
      ctaAnalysis: {
        hasDescriptiveCtas: boolean;
        hasPrimaryCta: boolean;
        explanation: string;
      };
      isImageHeavy: boolean;
      clarityScore: number;
      keyIssues: string[];
      recommendations: string[];
    };

    // Build findings from AI analysis
    const findings: Finding[] = [];
    const recommendations: Recommendation[] = [];

    if (!aiResult.headlineAnalysis.isDescriptive) {
      findings.push({
        severity: 'warning',
        code: 'CONTENT_UNCLEAR_VALUE_PROP',
        message: 'Homepage headline does not clearly communicate what the business offers',
        details: aiResult.headlineAnalysis.explanation,
      });
      recommendations.push({
        priority: 'high',
        code: 'CONTENT_ADD_VALUE_PROP',
        message: 'Replace vague headline with one that explains your products/services',
        codeExample: `<!-- Current: "${pageContent.headline || 'No headline'}" -->
<!-- Suggested: A headline that clearly states what you sell/do -->
<h1>[Your Product/Service] for [Your Target Audience]</h1>`,
      });
    }

    if (!aiResult.businessPurpose.isPurposeClear) {
      findings.push({
        severity: 'warning',
        code: 'CONTENT_UNCLEAR_PURPOSE',
        message: 'Homepage content is ambiguous about what the business does',
        details: aiResult.businessPurpose.explanation,
      });
      recommendations.push({
        priority: 'high',
        code: 'CONTENT_CLARIFY_PURPOSE',
        message: 'Add clear descriptive content about your products/services',
        codeExample: `<section class="what-we-do">
  <h2>What We Offer</h2>
  <p>Clearly describe your products or services here.</p>
</section>`,
      });
    }

    if (pageContent.ctaLabels.length === 0) {
      findings.push({
        severity: 'warning',
        code: 'CONTENT_NO_CTA',
        message: 'No clear call-to-action buttons found on homepage',
        details: 'Visitors may not know what action to take next.',
      });
    } else if (!aiResult.ctaAnalysis.hasDescriptiveCtas) {
      findings.push({
        severity: 'info',
        code: 'CONTENT_GENERIC_CTA',
        message: 'Call-to-action buttons use generic text',
        details: aiResult.ctaAnalysis.explanation,
      });
    }

    if (aiResult.isImageHeavy) {
      findings.push({
        severity: 'info',
        code: 'CONTENT_IMAGE_HEAVY',
        message: 'Homepage relies heavily on images with minimal descriptive text',
        details: 'While visuals are important, visitors need text to understand your offering.',
      });
    }

    return {
      usedAI: true,
      valueProposition: {
        hasClearValueProp: aiResult.headlineAnalysis.isDescriptive,
        mainHeadline: pageContent.headline,
        headlineDescriptive: aiResult.headlineAnalysis.isDescriptive,
        headlineAnalysis: aiResult.headlineAnalysis.explanation,
        tagline: pageContent.tagline,
      },
      cta: {
        count: pageContent.ctaLabels.length,
        hasDescriptiveLabels: aiResult.ctaAnalysis.hasDescriptiveCtas,
        labels: pageContent.ctaLabels.slice(0, 10),
        hasPrimaryCta: aiResult.ctaAnalysis.hasPrimaryCta,
        ctaAnalysis: aiResult.ctaAnalysis.explanation,
      },
      businessClarity: {
        isPurposeClear: aiResult.businessPurpose.isPurposeClear,
        inferredBusiness: aiResult.businessPurpose.inferredBusiness,
        confidence: aiResult.businessPurpose.confidence,
        purposeAnalysis: aiResult.businessPurpose.explanation,
        isImageHeavy: aiResult.isImageHeavy,
      },
      clarityScore: aiResult.clarityScore,
      findings,
      recommendations,
    };
  } catch (error) {
    console.warn('AI clarity analysis failed:', error);
    return null; // Caller should fall back to pattern-based analysis
  }
}
