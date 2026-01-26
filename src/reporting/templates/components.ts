/**
 * Premium HTML components for report generation.
 * Designed for professional consultant-quality reports.
 */

import type { Finding, Recommendation, Severity } from '../../types/findings.js';
import type { LetterGrade, CategoryGrade, GradeResult } from '../../types/grades.js';
import type { BrandingConfig } from '../../types/config.js';
import type { AIInsights } from '../ai-insights.js';

/**
 * Escape HTML entities to prevent XSS.
 */
export function escapeHtml(str: string): string {
  const htmlEntities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return str.replace(/[&<>"']/g, (char) => htmlEntities[char]);
}

/**
 * Get grade meaning text.
 */
function getGradeMeaning(grade: LetterGrade): string {
  const meanings: Record<LetterGrade, string> = {
    A: 'Excellent',
    B: 'Good',
    C: 'Needs Improvement',
    D: 'Poor',
    F: 'Critical Issues',
  };
  return meanings[grade];
}

/**
 * Format category name for display.
 */
export function formatCategoryName(key: string): string {
  const names: Record<string, string> = {
    seo: 'SEO Optimization',
    performance: 'Performance',
    security: 'Security',
    mobile: 'Mobile Experience',
    ux: 'User Experience',
    content: 'Content Quality',
    bestPractices: 'Best Practices',
    responsiveness: 'Responsiveness',
    crawlability: 'Crawlability',
  };
  return names[key] || key;
}

/**
 * Format category name (short version) for TOC.
 */
function formatCategoryNameShort(key: string): string {
  const names: Record<string, string> = {
    seo: 'SEO',
    performance: 'Performance',
    security: 'Security',
    mobile: 'Mobile',
    ux: 'User Experience',
    content: 'Content',
    bestPractices: 'Best Practices',
    responsiveness: 'Responsive Design',
    crawlability: 'Crawlability',
  };
  return names[key] || key;
}

/**
 * Get initials from a name.
 */
function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Generate the cover page.
 */
export function generateCoverPage(
  url: string,
  analyzedAt: Date,
  overall: GradeResult,
  branding: BrandingConfig
): string {
  const hostname = new URL(url).hostname;
  const dateStr = analyzedAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const logoHtml = branding.logo
    ? `<img src="${escapeHtml(branding.logo)}" alt="${escapeHtml(branding.companyName || 'Logo')}" class="cover-logo">`
    : '';

  const companyHtml = branding.companyName
    ? `<div class="cover-company">${escapeHtml(branding.companyName)}</div>`
    : '';

  const taglineHtml = branding.tagline
    ? `<div class="cover-tagline">${escapeHtml(branding.tagline)}</div>`
    : '';

  return `
    <div class="cover-page">
      <div class="cover-content">
        ${logoHtml}
        ${companyHtml}
        ${taglineHtml}

        <h1 class="cover-title">Website Analysis Report</h1>
        <p class="cover-subtitle">Comprehensive audit and strategic recommendations</p>

        <div class="cover-url">${escapeHtml(hostname)}</div>

        <div class="cover-grade">
          <div class="cover-grade-badge">
            <span class="cover-grade-label">Overall Score</span>
            <span class="cover-grade-value">${overall.grade}</span>
            <span class="cover-grade-score">${overall.score}%</span>
          </div>
        </div>

        <p class="cover-date">${dateStr}</p>
      </div>
    </div>
  `;
}

/**
 * Generate the consultant section.
 */
export function generateConsultantSection(branding: BrandingConfig): string {
  if (!branding.consultantName) {
    return '';
  }

  const initials = getInitials(branding.consultantName);

  const titleHtml = branding.consultantTitle
    ? `<div class="title">${escapeHtml(branding.consultantTitle)}</div>`
    : '';

  const contactParts: string[] = [];
  if (branding.consultantEmail) {
    contactParts.push(`<a href="mailto:${escapeHtml(branding.consultantEmail)}">${escapeHtml(branding.consultantEmail)}</a>`);
  }
  if (branding.consultantPhone) {
    contactParts.push(escapeHtml(branding.consultantPhone));
  }

  const contactHtml = contactParts.length > 0
    ? `<div class="consultant-contact">${contactParts.join(' &bull; ')}</div>`
    : '';

  return `
    <section class="consultant-section">
      <div class="consultant-intro">Prepared by</div>
      <div class="consultant-card">
        <div class="consultant-avatar">${initials}</div>
        <div class="consultant-info">
          <h3>${escapeHtml(branding.consultantName)}</h3>
          ${titleHtml}
          ${contactHtml}
        </div>
      </div>
    </section>
  `;
}

/**
 * Generate the table of contents.
 */
export function generateTableOfContents(
  categoryGrades: Record<string, CategoryGrade>
): string {
  const items = Object.entries(categoryGrades)
    .map(([key, grade]) => `
      <li class="toc-item">
        <span class="toc-grade grade-${grade.grade.toLowerCase()}">${grade.grade}</span>
        <a href="#section-${key}">${formatCategoryNameShort(key)}</a>
      </li>
    `)
    .join('');

  return `
    <section class="toc-section">
      <h2 class="section-title">Contents</h2>
      <ul class="toc-list">
        <li class="toc-item">
          <span class="toc-grade" style="background: var(--bg-section); color: var(--text-light);">01</span>
          <a href="#executive-summary">Executive Summary</a>
        </li>
        <li class="toc-item">
          <span class="toc-grade" style="background: var(--bg-section); color: var(--text-light);">02</span>
          <a href="#key-findings">Key Findings</a>
        </li>
        ${items}
      </ul>
    </section>
  `;
}

/**
 * Generate the executive summary section with AI-powered content.
 */
export function generateExecutiveSummary(
  overall: GradeResult,
  categoryGrades: Record<string, CategoryGrade>,
  summary: { totalFindings: number; errors: number; warnings: number; infos: number },
  url: string,
  aiInsights?: AIInsights | null
): string {
  const hostname = new URL(url).hostname;
  const gradeMeaning = getGradeMeaning(overall.grade);

  const categoryCards = Object.entries(categoryGrades)
    .map(([key, grade]) => `
      <div class="category-grade-card">
        <div class="category-grade-letter grade-${grade.grade.toLowerCase()}">${grade.grade}</div>
        <div class="category-grade-info">
          <div class="category-grade-name">${formatCategoryNameShort(key)}</div>
          <div class="category-grade-score">${grade.score}%</div>
        </div>
      </div>
    `)
    .join('');

  // Use AI-generated summary if available, otherwise use fallback
  const summaryContent = aiInsights?.executiveSummary
    ? aiInsights.executiveSummary.split('\n\n').map(p => `<p class="summary-paragraph">${escapeHtml(p)}</p>`).join('')
    : `<p class="summary-intro">
        This report presents a comprehensive analysis of <strong>${escapeHtml(hostname)}</strong>,
        evaluating the website across nine critical dimensions including performance, security, SEO,
        and user experience. The analysis identifies specific areas for improvement and provides
        actionable recommendations prioritized by impact.
      </p>`;

  // Generate key takeaways if available
  const keyTakeawaysHtml = aiInsights?.keyTakeaways
    ? `<div class="key-takeaways">
        <h4 class="takeaways-title">Key Takeaways</h4>
        <ul class="takeaways-list">
          ${aiInsights.keyTakeaways.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </div>`
    : '';

  return `
    <section class="executive-summary" id="executive-summary">
      <h2 class="section-title">Executive Summary</h2>

      <div class="summary-content">
        ${summaryContent}
      </div>

      ${keyTakeawaysHtml}

      <div class="summary-grid">
        <div class="overall-grade-card">
          <div class="grade-label">Overall Grade</div>
          <div class="grade-circle grade-${overall.grade.toLowerCase()}">
            <span class="letter">${overall.grade}</span>
            <span class="score">${overall.score}%</span>
          </div>
          <div class="grade-meaning">${gradeMeaning}</div>
        </div>

        <div class="category-grades-grid">
          ${categoryCards}
        </div>
      </div>
    </section>

    <div class="stats-bar">
      <div class="stat-item">
        <div class="stat-value">${summary.totalFindings}</div>
        <div class="stat-label">Total Findings</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${summary.errors}</div>
        <div class="stat-label">Critical Issues</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${summary.warnings}</div>
        <div class="stat-label">Warnings</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${summary.infos}</div>
        <div class="stat-label">Suggestions</div>
      </div>
    </div>
  `;
}

/**
 * Generate key findings section with top issues and wins.
 */
export function generateKeyFindings(
  categoryGrades: Record<string, CategoryGrade>,
  allFindings: Finding[]
): string {
  // Find critical issues (top errors)
  const errors = allFindings.filter(f => f.severity === 'error').slice(0, 2);
  const warnings = allFindings.filter(f => f.severity === 'warning').slice(0, 1);

  // Find strengths (categories with A or B grades)
  const strengths = Object.entries(categoryGrades)
    .filter(([, grade]) => grade.grade === 'A' || grade.grade === 'B')
    .slice(0, 1);

  const keyPoints: string[] = [];

  // Critical issues
  errors.forEach(error => {
    keyPoints.push(`
      <div class="key-point-card priority-critical">
        <div class="key-point-label critical">Critical Issue</div>
        <div class="key-point-title">${escapeHtml(error.message)}</div>
        <div class="key-point-desc">${error.details ? escapeHtml(error.details.slice(0, 120)) + '...' : 'Requires immediate attention.'}</div>
      </div>
    `);
  });

  // Important warnings (if we have room)
  if (keyPoints.length < 2 && warnings.length > 0) {
    warnings.forEach(warning => {
      keyPoints.push(`
        <div class="key-point-card priority-important">
          <div class="key-point-label important">Important</div>
          <div class="key-point-title">${escapeHtml(warning.message)}</div>
          <div class="key-point-desc">${warning.details ? escapeHtml(warning.details.slice(0, 120)) + '...' : 'Should be addressed soon.'}</div>
        </div>
      `);
    });
  }

  // Positive findings
  strengths.forEach(([key, grade]) => {
    keyPoints.push(`
      <div class="key-point-card priority-positive">
        <div class="key-point-label positive">Strength</div>
        <div class="key-point-title">${formatCategoryNameShort(key)} - Grade ${grade.grade}</div>
        <div class="key-point-desc">Performing well in this area with a score of ${grade.score}%. Maintain current practices.</div>
      </div>
    `);
  });

  // Pad with more findings if needed
  while (keyPoints.length < 3 && allFindings.length > keyPoints.length) {
    const finding = allFindings[keyPoints.length];
    const priority = finding.severity === 'error' ? 'critical' : finding.severity === 'warning' ? 'important' : 'positive';
    keyPoints.push(`
      <div class="key-point-card priority-${priority}">
        <div class="key-point-label ${priority}">${finding.severity === 'info' ? 'Note' : finding.severity}</div>
        <div class="key-point-title">${escapeHtml(finding.message)}</div>
        <div class="key-point-desc">${finding.details ? escapeHtml(finding.details.slice(0, 120)) + '...' : ''}</div>
      </div>
    `);
  }

  return `
    <section class="key-findings" id="key-findings">
      <h2 class="section-title">Key Findings</h2>
      <div class="key-points-grid">
        ${keyPoints.join('')}
      </div>
    </section>
  `;
}

/**
 * Generate a finding card.
 */
export function generateFindingCard(finding: Finding): string {
  const severityLabel = finding.severity === 'error' ? 'Critical' : finding.severity === 'warning' ? 'Warning' : 'Note';

  const detailsHtml = finding.details
    ? `<div class="finding-details">${escapeHtml(finding.details)}</div>`
    : '';

  return `
    <div class="finding-card">
      <div class="finding-severity ${finding.severity}"></div>
      <div class="finding-content">
        <div class="finding-header">
          <span class="finding-badge ${finding.severity}">${severityLabel}</span>
          <span class="finding-message">${escapeHtml(finding.message)}</span>
        </div>
        ${detailsHtml}
      </div>
    </div>
  `;
}

/**
 * Generate a recommendation item.
 */
export function generateRecommendationItem(rec: Recommendation): string {
  const priorityLabel = rec.priority === 'high' ? 'High Priority' : rec.priority === 'medium' ? 'Medium' : 'Low';

  const codeHtml = rec.codeExample
    ? `<pre class="code-example">${escapeHtml(rec.codeExample)}</pre>`
    : '';

  return `
    <div class="recommendation-item">
      <span class="recommendation-priority">${priorityLabel}</span>
      <span class="recommendation-message">${escapeHtml(rec.message)}</span>
      ${codeHtml}
    </div>
  `;
}

/**
 * Generate findings list or "no findings" message.
 */
function generateFindingsList(findings: Finding[]): string {
  if (findings.length === 0) {
    return `
      <div class="no-findings">
        <div class="no-findings-icon">&#10003;</div>
        <div>Excellent! No issues found in this category.</div>
      </div>
    `;
  }
  return `<div class="findings-container">${findings.map(generateFindingCard).join('')}</div>`;
}

/**
 * Generate recommendations section.
 */
function generateRecommendationsSection(recommendations: Recommendation[]): string {
  if (recommendations.length === 0) {
    return '';
  }

  return `
    <div class="recommendations-section">
      <h4 class="recommendations-title">&#9733; Recommendations</h4>
      ${recommendations.map(generateRecommendationItem).join('')}
    </div>
  `;
}

/**
 * Generate a category section with header, grade, findings, and recommendations.
 */
export function generateCategorySection(
  key: string,
  title: string,
  grade: CategoryGrade,
  findings: Finding[],
  recommendations: Recommendation[]
): string {
  return `
    <section class="category-section" id="section-${key}">
      <div class="category-header">
        <h3 class="category-title">${escapeHtml(title)}</h3>
        <div class="category-grade-badge grade-${grade.grade.toLowerCase()}">
          <span class="letter">${grade.grade}</span>
          <span class="score">${grade.score}%</span>
        </div>
      </div>
      ${generateFindingsList(findings)}
      ${generateRecommendationsSection(recommendations)}
    </section>
  `;
}

/**
 * Generate sticky navigation bar.
 */
export function generateStickyNav(
  branding: BrandingConfig,
  categoryGrades: Record<string, CategoryGrade>
): string {
  const brandName = branding.companyName || 'Website Analysis';

  const categoryLinks = Object.entries(categoryGrades)
    .map(([key]) => `<a href="#section-${key}">${formatCategoryNameShort(key)}</a>`)
    .join('');

  return `
    <nav class="sticky-nav">
      <div class="sticky-nav-brand">${escapeHtml(brandName)}</div>
      <div class="sticky-nav-links">
        <a href="#executive-summary">Summary</a>
        <a href="#key-findings">Key Findings</a>
        <a href="#strategic-insights">Strategy</a>
        ${categoryLinks}
      </div>
    </nav>
  `;
}

/**
 * Strategic insight type for consultant recommendations.
 */
interface StrategicInsight {
  icon: string;
  title: string;
  text: string;
  impact: 'high' | 'medium' | 'low';
  highlight?: boolean;
}

/**
 * Generate strategic insights based on analysis results.
 * These are consultant-style recommendations, not just technical findings.
 */
function generateStrategicInsightsData(
  categoryGrades: Record<string, CategoryGrade>,
  allFindings: Finding[],
  url: string
): StrategicInsight[] {
  const insights: StrategicInsight[] = [];
  const hostname = new URL(url).hostname;

  // Check for conversion optimization opportunities
  const uxGrade = categoryGrades['ux'];
  const mobileGrade = categoryGrades['mobile'];

  // Always recommend engagement tools for business sites
  insights.push({
    icon: '💬',
    title: 'Add Live Chat or WhatsApp Widget',
    text: `Consider adding a floating chat widget (WhatsApp Business, Intercom, or Tidio) to initiate conversations with visitors. This can significantly increase lead generation by letting potential customers ask questions instantly without leaving the page.`,
    impact: 'high',
    highlight: true,
  });

  // Booking/CTA recommendation
  insights.push({
    icon: '📅',
    title: 'Add Floating Appointment Booking',
    text: `A persistent "Book Now" or "Get Quote" button that follows users as they scroll can dramatically improve conversion rates. Tools like Calendly, Acuity, or a custom form modal make it easy for visitors to take action.`,
    impact: 'high',
    highlight: true,
  });

  // Mobile-specific insight if mobile needs work
  if (mobileGrade && (mobileGrade.grade === 'C' || mobileGrade.grade === 'D' || mobileGrade.grade === 'F')) {
    insights.push({
      icon: '📱',
      title: 'Prioritize Mobile Experience',
      text: `With over 60% of web traffic coming from mobile devices, the current mobile experience is costing you potential customers. Focus on tap-friendly buttons, readable text without zooming, and eliminating horizontal scrolling.`,
      impact: 'high',
    });
  }

  // Performance insight if slow
  const perfGrade = categoryGrades['performance'];
  if (perfGrade && (perfGrade.grade === 'C' || perfGrade.grade === 'D' || perfGrade.grade === 'F')) {
    insights.push({
      icon: '⚡',
      title: 'Speed Equals Revenue',
      text: `Studies show that a 1-second delay in page load time can result in 7% fewer conversions. Optimizing images, leveraging browser caching, and considering a CDN could significantly improve user engagement and search rankings.`,
      impact: 'high',
    });
  } else {
    insights.push({
      icon: '⚡',
      title: 'Maintain Performance Edge',
      text: `Good page speed gives you a competitive advantage. Continue monitoring performance as you add new features, and consider implementing lazy loading for images below the fold.`,
      impact: 'low',
    });
  }

  // SEO insight
  const seoGrade = categoryGrades['seo'];
  const hasMissingMeta = allFindings.some(f => f.message.toLowerCase().includes('meta description'));
  if (hasMissingMeta) {
    insights.push({
      icon: '🔍',
      title: 'Craft Compelling Meta Descriptions',
      text: `Your pages are missing meta descriptions, which are your "elevator pitch" in search results. Well-written descriptions with a clear call-to-action can improve click-through rates by 5-10%, even without changing your rankings.`,
      impact: 'medium',
    });
  }

  // Social sharing insight
  const hasMissingSocial = allFindings.some(f => f.message.toLowerCase().includes('open graph'));
  if (hasMissingSocial) {
    insights.push({
      icon: '📣',
      title: 'Optimize for Social Sharing',
      text: `When someone shares your site on LinkedIn, Facebook, or WhatsApp, it currently shows a generic preview. Adding Open Graph tags ensures your brand looks professional and clickable when shared, increasing referral traffic.`,
      impact: 'medium',
    });
  }

  // Security trust signal
  const securityGrade = categoryGrades['security'];
  if (securityGrade && (securityGrade.grade === 'D' || securityGrade.grade === 'F')) {
    insights.push({
      icon: '🛡️',
      title: 'Build Trust with Security',
      text: `Visitors (and Google) notice security issues. Missing security headers and insecure cookies can trigger browser warnings and erode trust. These are typically quick server configuration fixes with high ROI.`,
      impact: 'medium',
    });
  }

  // Content insight
  const contentGrade = categoryGrades['content'];
  if (contentGrade && (contentGrade.grade === 'C' || contentGrade.grade === 'D' || contentGrade.grade === 'F')) {
    insights.push({
      icon: '✍️',
      title: 'Simplify Your Message',
      text: `Content readability affects how long visitors stay and whether they convert. Consider shorter sentences, clearer headings, and bullet points to make your value proposition instantly clear.`,
      impact: 'medium',
    });
  }

  return insights.slice(0, 6); // Max 6 insights
}

/**
 * Generate strategic insights section with AI-powered recommendations.
 */
export function generateStrategicInsights(
  categoryGrades: Record<string, CategoryGrade>,
  allFindings: Finding[],
  url: string,
  branding: BrandingConfig,
  aiInsights?: AIInsights | null
): string {
  const consultantName = branding.consultantName || 'Your Consultant';
  const initials = consultantName.split(' ').map(p => p.charAt(0)).join('').toUpperCase().slice(0, 2);

  let insightCards: string;
  let introText: string;
  let closingNote: string;

  if (aiInsights?.strategicRecommendations && aiInsights.strategicRecommendations.length > 0) {
    // Use AI-generated recommendations
    const priorityIcons: Record<string, string> = {
      critical: '🚨',
      high: '⚡',
      medium: '💡',
    };

    insightCards = aiInsights.strategicRecommendations.map((rec, idx) => `
      <div class="insight-card${rec.priority === 'critical' || rec.priority === 'high' ? ' highlight' : ''}">
        <div class="insight-icon">${priorityIcons[rec.priority] || '💡'}</div>
        <h4 class="insight-title">${escapeHtml(rec.title)}</h4>
        <p class="insight-text">${escapeHtml(rec.insight)}</p>
        <div class="insight-business-impact">
          <strong>Business Impact:</strong> ${escapeHtml(rec.businessImpact)}
        </div>
        <span class="insight-impact ${rec.priority}">${rec.priority} priority</span>
      </div>
    `).join('');

    introText = `Based on my analysis of your website, I've identified specific opportunities that could
      meaningfully improve your business outcomes. These aren't generic suggestions—they're tailored to
      what I observed during this audit and what I believe will have the greatest impact for your situation.`;

    closingNote = aiInsights.closingNote || `These recommendations are prioritized by potential business impact.
      I'm available to discuss implementation strategy and help you determine the best sequence based on
      your resources and goals.`;
  } else {
    // Fallback to generated insights
    const insights = generateStrategicInsightsData(categoryGrades, allFindings, url);
    insightCards = insights.map(insight => `
      <div class="insight-card${insight.highlight ? ' highlight' : ''}">
        <div class="insight-icon">${insight.icon}</div>
        <h4 class="insight-title">${escapeHtml(insight.title)}</h4>
        <p class="insight-text">${escapeHtml(insight.text)}</p>
        <span class="insight-impact ${insight.impact}">${insight.impact} impact</span>
      </div>
    `).join('');

    introText = `Beyond the technical metrics, here are actionable strategies I recommend to improve
      your website's effectiveness as a business tool. These insights are based on industry
      best practices and what I've seen work for similar businesses.`;

    closingNote = `These recommendations are prioritized by potential business impact. I suggest tackling the
      high-impact items first, as they typically offer the best return on investment. If you'd like
      to discuss implementation strategy or need help prioritizing based on your specific goals,
      I'm happy to schedule a follow-up call.`;
  }

  return `
    <section class="strategic-insights" id="strategic-insights">
      <h2 class="section-title">Strategic Recommendations</h2>

      <p class="insights-intro">${introText}</p>

      <div class="insight-cards">
        ${insightCards}
      </div>

      <div class="consultant-note">
        <div class="consultant-note-avatar">${initials}</div>
        <div class="consultant-note-content">
          <div class="consultant-note-header">A note from ${escapeHtml(consultantName)}</div>
          <p class="consultant-note-text">${escapeHtml(closingNote)}</p>
        </div>
      </div>
    </section>
  `;
}

/**
 * Generate the report footer.
 */
export function generateFooter(branding: BrandingConfig, analyzedAt: Date): string {
  const logoHtml = branding.logo
    ? `<img src="${escapeHtml(branding.logo)}" alt="" class="footer-logo">`
    : '';

  const companyHtml = branding.companyName
    ? `<div class="footer-company">${escapeHtml(branding.companyName)}</div>`
    : '';

  const taglineHtml = branding.tagline
    ? `<div class="footer-tagline">${escapeHtml(branding.tagline)}</div>`
    : '';

  const footerText = branding.footerText
    ? escapeHtml(branding.footerText)
    : 'Thank you for choosing our services.';

  return `
    <footer class="report-footer">
      ${logoHtml}
      ${companyHtml}
      ${taglineHtml}

      <div class="footer-divider"></div>

      <p class="footer-text">${footerText}</p>

      <div class="footer-disclaimer">
        This report was generated on ${analyzedAt.toISOString().split('T')[0]} and represents
        the state of the website at that time. Web technologies evolve rapidly, and we recommend
        periodic re-evaluation to maintain optimal performance and compliance.
      </div>
    </footer>
  `;
}

// Legacy exports for compatibility
export function generateGradeBadge(
  grade: LetterGrade,
  score: number,
  small = false
): string {
  if (small) {
    return `<div class="category-grade-letter grade-${grade.toLowerCase()}">${grade}</div>`;
  }
  return `
    <div class="grade-circle grade-${grade.toLowerCase()}">
      <span class="letter">${grade}</span>
      <span class="score">${score}%</span>
    </div>
  `;
}

export function generateSeverityIcon(severity: Severity): string {
  const labels: Record<Severity, string> = {
    error: 'Critical',
    warning: 'Warning',
    info: 'Note',
  };
  return `<span class="finding-badge ${severity}">${labels[severity]}</span>`;
}
