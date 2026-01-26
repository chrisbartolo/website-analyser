/**
 * AI-powered insights generation using Claude.
 * Creates personalized, consultant-quality content for reports.
 */

import Anthropic from '@anthropic-ai/sdk';
import type { GradedAnalysisResult, CategoryGrade } from '../types/grades.js';
import type { Finding } from '../types/findings.js';
import type { BrandingConfig } from '../types/config.js';

/**
 * AI-generated insights structure.
 */
export interface AIInsights {
  executiveSummary: string;
  keyTakeaways: string[];
  strategicRecommendations: Array<{
    title: string;
    insight: string;
    businessImpact: string;
    priority: 'critical' | 'high' | 'medium';
  }>;
  categoryInsights: Record<string, string>;
  closingNote: string;
}

/**
 * Category display names.
 */
const CATEGORY_NAMES: Record<string, string> = {
  seo: 'SEO',
  performance: 'Performance',
  security: 'Security',
  mobile: 'Mobile Experience',
  ux: 'User Experience',
  content: 'Content Quality',
  bestPractices: 'Best Practices',
  responsiveness: 'Responsiveness',
  crawlability: 'Crawlability',
};

/**
 * Extract page content context for AI analysis.
 */
function extractPageContext(result: GradedAnalysisResult): string {
  const context: string[] = [];

  // Meta information
  if (result.seo) {
    const title = result.seo.meta.title.value;
    const description = result.seo.meta.description.value;

    context.push('PAGE META:');
    context.push(`Title: ${title || '(not set)'}`);
    context.push(`Description: ${description || '(not set)'}`);

    // H1 headlines
    if (result.seo.headings.h1Text && result.seo.headings.h1Text.length > 0) {
      context.push(`\nMAIN HEADLINES (H1s):`);
      result.seo.headings.h1Text.slice(0, 5).forEach(h => {
        context.push(`- "${h}"`);
      });
    }
  }

  // Content clarity information
  if (result.content && 'clarity' in result.content) {
    const clarity = result.content.clarity as {
      usedAI: boolean;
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

    context.push('\nCONTENT CLARITY ANALYSIS:');
    context.push(`- Analysis method: ${clarity.usedAI ? 'AI-powered' : 'Pattern-based'}`);
    context.push(`- Value proposition clear: ${clarity.hasClearValueProp ? 'Yes' : 'NO - headline is vague'}`);
    context.push(`- Business purpose clear: ${clarity.isPurposeClear ? 'Yes' : 'NO - unclear what they offer'}`);
    context.push(`- CTAs found: ${clarity.ctaCount}`);
    context.push(`- Descriptive CTAs: ${clarity.hasDescriptiveCtas ? 'Yes' : 'No - generic button text'}`);
    context.push(`- Image-heavy with little text: ${clarity.isImageHeavy ? 'YES' : 'No'}`);
    context.push(`- Clarity score: ${clarity.clarityScore}%`);

    // Include AI analysis details if available
    if (clarity.usedAI && clarity.aiAnalysis) {
      context.push('\nAI CLARITY ANALYSIS DETAILS:');
      context.push(`- Headline analysis: ${clarity.aiAnalysis.headlineAnalysis}`);
      context.push(`- Purpose analysis: ${clarity.aiAnalysis.purposeAnalysis}`);
      context.push(`- CTA analysis: ${clarity.aiAnalysis.ctaAnalysis}`);
      if (clarity.aiAnalysis.inferredBusiness) {
        context.push(`- Inferred business (confidence: ${clarity.aiAnalysis.confidence}): ${clarity.aiAnalysis.inferredBusiness}`);
      } else {
        context.push(`- Inferred business: COULD NOT DETERMINE - business purpose is unclear`);
      }
    }
  }

  return context.join('\n');
}

/**
 * Format findings for the AI prompt.
 */
function formatFindingsForPrompt(result: GradedAnalysisResult): string {
  const sections: string[] = [];

  for (const [key, name] of Object.entries(CATEGORY_NAMES)) {
    const grade = result.grades[key as keyof typeof result.grades] as CategoryGrade;
    const categoryResult = result[key as keyof GradedAnalysisResult];

    if (!categoryResult || typeof categoryResult !== 'object' || !('findings' in categoryResult)) {
      continue;
    }

    const findings = categoryResult.findings as Finding[];
    const errors = findings.filter(f => f.severity === 'error');
    const warnings = findings.filter(f => f.severity === 'warning');

    let section = `\n## ${name} (Grade: ${grade.grade}, Score: ${grade.score}%)\n`;

    if (errors.length > 0) {
      section += `Critical Issues:\n`;
      errors.forEach(f => {
        section += `- ${f.message}\n`;
      });
    }

    if (warnings.length > 0) {
      section += `Warnings:\n`;
      warnings.forEach(f => {
        section += `- ${f.message}\n`;
      });
    }

    if (errors.length === 0 && warnings.length === 0) {
      section += `No significant issues found.\n`;
    }

    sections.push(section);
  }

  return sections.join('\n');
}

/**
 * Generate AI-powered insights using Claude.
 */
export async function generateAIInsights(
  result: GradedAnalysisResult,
  branding: BrandingConfig
): Promise<AIInsights | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.warn('ANTHROPIC_API_KEY not set - using fallback content');
    return null;
  }

  const client = new Anthropic({ apiKey });
  const hostname = new URL(result.url).hostname;
  const consultantName = branding.consultantName || 'Your Consultant';
  const companyName = branding.companyName || 'our team';

  const findingsText = formatFindingsForPrompt(result);
  const pageContext = extractPageContext(result);

  const prompt = `You are ${consultantName}, a senior digital strategy consultant at ${companyName}. You've just completed a comprehensive website audit for a client.

WEBSITE ANALYZED: ${result.url}
OVERALL GRADE: ${result.grades.overall.grade} (${result.grades.overall.score}%)
TOTAL FINDINGS: ${result.summary.totalFindings} (${result.summary.errors} critical, ${result.summary.warnings} warnings)

${pageContext}

DETAILED FINDINGS BY CATEGORY:
${findingsText}

Based on this analysis, write personalized, insightful content for the client's report. The tone should be professional but warm, like a trusted advisor who genuinely wants to help their business succeed. Avoid generic advice - be specific to what you see in the data.

Respond with a JSON object in this exact format:
{
  "executiveSummary": "A 3-4 paragraph personalized narrative about THIS specific website. Start by acknowledging what they're doing well, then address the key concerns, and end with an optimistic but realistic outlook. Reference specific findings. Don't use bullet points - write flowing prose that sounds like a consultant who spent time reviewing the site. IMPORTANT: If the content clarity analysis shows the business purpose is unclear, mention this as a key concern - explain that visitors may not understand what the business offers.",

  "keyTakeaways": [
    "First key insight - specific to this site",
    "Second key insight",
    "Third key insight"
  ],

  "strategicRecommendations": [
    {
      "title": "Recommendation title",
      "insight": "Detailed explanation of why this matters for THEIR business specifically. What did you observe that led to this recommendation?",
      "businessImpact": "Concrete business impact - be specific about potential outcomes (conversions, trust, revenue, user experience)",
      "priority": "critical"
    }
  ],

  "categoryInsights": {
    "seo": "One paragraph of personalized insight about their SEO situation",
    "performance": "One paragraph about performance",
    "security": "One paragraph about security",
    "mobile": "One paragraph about mobile",
    "ux": "One paragraph about UX",
    "content": "One paragraph about content - if content clarity is poor, emphasize that visitors may struggle to understand what the business offers"
  },

  "closingNote": "A warm, personal closing note from the consultant offering to discuss the findings and help prioritize next steps. Make it feel human and genuine, not templated."
}

CRITICAL GUIDELINES - READ CAREFULLY:

1. **NEVER ASSUME OR GUESS** what the business does. You do NOT have enough information to know. Only describe what is EXPLICITLY and FACTUALLY stated in the page meta, headlines, and content.
   - WRONG: "StyleInterni is an interior design company that creates beautiful spaces"
   - RIGHT: "The website's purpose is unclear - visitors cannot easily determine what products or services are offered"

2. If the content clarity analysis shows "Business purpose clear: NO" or "Value proposition clear: NO", you MUST explicitly state this is a major problem. Do NOT try to infer or guess what the business might do.

3. If headlines are vague (like "Life's too short for ordinary design", "Welcome", "Discover", "Experience the difference"), call this out as a critical issue. These headlines tell visitors NOTHING about what's being sold.

4. NEVER use phrases like:
   - "appears to be a [X] company"
   - "seems to offer [X] services"
   - "likely specializes in [X]"
   Instead, say: "The homepage does not clearly communicate what products or services are offered"

5. Be specific to THIS website, not generic advice
6. Reference actual findings from the data
7. Think about the BUSINESS impact, not just technical fixes
8. Sound like a human consultant, not a tool
9. Include specific suggestions like "add WhatsApp chat widget", "implement appointment booking", "add trust badges" where relevant
10. For the strategic recommendations, include 4-6 items, prioritized by business impact
11. The executiveSummary should NOT use headers or bullet points - it should read like a letter

IF THE BUSINESS PURPOSE IS UNCLEAR (this is CRITICAL):
- Make "Clarify Your Value Proposition" the #1 critical priority recommendation
- In the executive summary, LEAD with this issue - it's the most important problem
- State clearly: "A visitor landing on this homepage would not understand what is being sold or offered"
- In content insights, explain that relying on images and vague headlines fails to communicate the offering
- Do NOT speculate about what the business might do

Return ONLY the JSON object, no other text.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    // Parse the JSON response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from response');
    }

    const insights = JSON.parse(jsonMatch[0]) as AIInsights;
    return insights;
  } catch (error) {
    console.warn('AI insights generation failed:', error);
    return null;
  }
}

/**
 * Generate fallback insights when AI is not available.
 */
export function generateFallbackInsights(
  result: GradedAnalysisResult,
  branding: BrandingConfig
): AIInsights {
  const hostname = new URL(result.url).hostname;
  const consultantName = branding.consultantName || 'Your Consultant';
  const overallGrade = result.grades.overall;

  // Check content clarity
  const hasContentClarity = result.content !== null && 'clarity' in result.content;
  const clarity = (hasContentClarity && result.content) ? result.content.clarity as {
    hasClearValueProp: boolean;
    isPurposeClear: boolean;
    ctaCount: number;
    hasDescriptiveCtas: boolean;
    isImageHeavy: boolean;
    clarityScore: number;
  } : null;

  const hasUnclearPurpose = clarity && (!clarity.hasClearValueProp || !clarity.isPurposeClear);

  // Determine overall tone based on grade
  let summaryTone: string;
  if (overallGrade.grade === 'A' || overallGrade.grade === 'B') {
    summaryTone = `${hostname} demonstrates a solid foundation across most areas of our analysis. The website shows attention to quality in several key dimensions, which positions it well against competitors.`;
  } else if (overallGrade.grade === 'C') {
    summaryTone = `${hostname} has a functional foundation but there are several areas where strategic improvements could significantly enhance both user experience and business outcomes.`;
  } else {
    summaryTone = `${hostname} has some foundational elements in place, but our analysis reveals several critical areas that require attention to ensure the website effectively supports business goals.`;
  }

  // Add content clarity issue to summary if detected
  if (hasUnclearPurpose) {
    summaryTone += ` One notable concern is that visitors may not immediately understand what products or services are being offered. The homepage relies heavily on imagery with limited descriptive text, which can leave potential customers unsure about the business offering.`;
  }

  // Build recommendations based on actual findings
  const recommendations: AIInsights['strategicRecommendations'] = [];

  // Add content clarity recommendation first if needed
  if (hasUnclearPurpose) {
    recommendations.push({
      title: 'Clarify Your Value Proposition',
      insight: 'The homepage headline and content do not clearly communicate what your business offers. Visitors arriving at your site may struggle to understand your products or services within the first few seconds.',
      businessImpact: 'Studies show visitors decide within 3-5 seconds whether to stay on a site. A clear value proposition can reduce bounce rates by 20-30% and significantly improve conversion rates.',
      priority: 'critical',
    });
  }

  // Always recommend engagement tools
  recommendations.push({
    title: 'Implement Conversation Starters',
    insight: 'Adding a live chat widget (WhatsApp Business, Intercom, or similar) creates immediate engagement opportunities with visitors who might otherwise leave without making contact.',
    businessImpact: 'Businesses typically see 20-40% more leads after implementing chat widgets, as they capture visitors who have questions but won\'t fill out a form.',
    priority: 'high',
  });

  recommendations.push({
    title: 'Add Persistent Call-to-Action',
    insight: 'A floating "Book Appointment" or "Get Quote" button that stays visible as users scroll ensures your primary conversion action is always accessible.',
    businessImpact: 'Persistent CTAs can improve conversion rates by 15-25% by reducing friction in the customer journey.',
    priority: 'high',
  });

  if (result.grades.performance.grade === 'C' || result.grades.performance.grade === 'D' || result.grades.performance.grade === 'F') {
    recommendations.push({
      title: 'Prioritize Page Speed Optimization',
      insight: 'The current load times are impacting user experience. Visitors expect pages to load in under 3 seconds, and each additional second increases bounce rates significantly.',
      businessImpact: 'A 1-second improvement in load time can increase conversions by 7% and improve search rankings.',
      priority: 'critical',
    });
  }

  if (result.grades.security.grade === 'D' || result.grades.security.grade === 'F') {
    recommendations.push({
      title: 'Address Security Headers',
      insight: 'Missing security headers can trigger browser warnings and erode visitor trust. These are typically quick server configuration fixes.',
      businessImpact: 'Security improvements build trust, which is essential for conversion, especially for businesses handling inquiries or transactions.',
      priority: 'critical',
    });
  }

  // Key takeaways
  const takeaways = [
    `Overall website health score: ${overallGrade.grade} (${overallGrade.score}%)`,
    `${result.summary.errors} critical issues requiring immediate attention`,
    `${result.summary.warnings} warnings that should be addressed soon`,
  ];

  if (hasUnclearPurpose) {
    takeaways.push('Homepage does not clearly communicate what the business offers - visitors may leave confused');
  } else {
    takeaways.push('Multiple opportunities to improve visitor engagement and conversion');
  }

  // Content insight based on clarity
  let contentInsight = `Content quality scored ${result.grades.content.score}%. `;
  if (hasUnclearPurpose) {
    contentInsight += `A key concern is that the homepage does not clearly communicate what products or services are offered. The site appears to rely heavily on imagery with vague headlines, which may leave visitors unsure about the business. Consider adding a clear value proposition headline and descriptive text explaining your offerings.`;
  } else if (result.grades.content.grade === 'A' || result.grades.content.grade === 'B') {
    contentInsight += 'Content is well-structured and communicates effectively.';
  } else {
    contentInsight += 'Simplifying content and improving readability would help engagement.';
  }

  return {
    executiveSummary: `${summaryTone}\n\nOur comprehensive audit evaluated nine critical dimensions of your web presence, from technical performance to user experience. With an overall score of ${overallGrade.score}%, there are clear opportunities for improvement that could meaningfully impact your business outcomes.\n\nThe most pressing areas to address are those affecting user trust and engagement. In today's digital landscape, visitors make split-second judgments about whether to stay on a site or leave. The recommendations in this report are prioritized to help you focus on changes that will have the greatest impact on converting visitors into customers.\n\nI've outlined specific, actionable steps below, organized by priority. I recommend starting with the high-impact items and working through the list systematically. Each improvement builds on the last, creating a compounding positive effect on your overall digital presence.`,
    keyTakeaways: takeaways,
    strategicRecommendations: recommendations,
    categoryInsights: {
      seo: `SEO scored ${result.grades.seo.score}%. ${result.grades.seo.grade === 'A' || result.grades.seo.grade === 'B' ? 'The fundamentals are in place.' : 'There are opportunities to improve visibility in search results.'} Focus on meta descriptions and structured data to improve click-through rates from search.`,
      performance: `Performance scored ${result.grades.performance.score}%. ${result.grades.performance.grade === 'A' || result.grades.performance.grade === 'B' ? 'Load times are competitive.' : 'Page speed improvements would benefit both user experience and search rankings.'} Consider image optimization and caching strategies.`,
      security: `Security scored ${result.grades.security.score}%. ${result.grades.security.grade === 'A' || result.grades.security.grade === 'B' ? 'Good security posture.' : 'Adding security headers would improve trust signals.'} SSL is in place, which is essential for visitor trust.`,
      mobile: `Mobile experience scored ${result.grades.mobile.score}%. ${result.grades.mobile.grade === 'A' || result.grades.mobile.grade === 'B' ? 'The site handles mobile well.' : 'With majority of traffic from mobile devices, optimizing this experience is crucial.'}`,
      ux: `User experience scored ${result.grades.ux.score}%. ${result.grades.ux.grade === 'A' || result.grades.ux.grade === 'B' ? 'Navigation and usability are solid.' : 'Improvements to navigation and link visibility would help visitors find what they need.'}`,
      content: contentInsight,
    },
    closingNote: `Thank you for the opportunity to analyze your website. I hope these insights provide a clear roadmap for improvement. I'm available to discuss these findings in detail and help you prioritize based on your specific business goals and resources. Don't hesitate to reach out if you have questions or would like to explore any of these recommendations further.\n\nBest regards,\n${consultantName}`,
  };
}
