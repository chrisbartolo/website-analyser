/**
 * Premium HTML report template.
 * Composes styles and components into a professional consultant-quality document.
 */

import type { GradedAnalysisResult } from '../../types/grades.js';
import type { BrandingConfig } from '../../types/config.js';
import type { Finding } from '../../types/findings.js';
import type { AIInsights } from '../ai-insights.js';
import { generateStyles } from './styles.js';
import {
  generateCoverPage,
  generateConsultantSection,
  generateStickyNav,
  generateTableOfContents,
  generateExecutiveSummary,
  generateKeyFindings,
  generateStrategicInsights,
  generateCategorySection,
  generateFooter,
  escapeHtml,
  formatCategoryName,
} from './components.js';

/**
 * Category configuration for report sections.
 */
const CATEGORIES = [
  { key: 'seo', title: 'SEO Optimization' },
  { key: 'performance', title: 'Performance' },
  { key: 'security', title: 'Security' },
  { key: 'mobile', title: 'Mobile Experience' },
  { key: 'ux', title: 'User Experience' },
  { key: 'content', title: 'Content Quality' },
  { key: 'bestPractices', title: 'Best Practices' },
  { key: 'responsiveness', title: 'Responsiveness' },
  { key: 'crawlability', title: 'Crawlability' },
] as const;

/**
 * Collect all findings from all categories.
 */
function collectAllFindings(result: GradedAnalysisResult): Finding[] {
  const findings: Finding[] = [];

  for (const { key } of CATEGORIES) {
    const categoryResult = result[key as keyof GradedAnalysisResult];
    if (categoryResult && typeof categoryResult === 'object' && 'findings' in categoryResult) {
      findings.push(...(categoryResult.findings as Finding[]));
    }
  }

  // Sort by severity: errors first, then warnings, then info
  const severityOrder = { error: 0, warning: 1, info: 2 };
  findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return findings;
}

/**
 * Generate complete HTML report.
 *
 * @param result - Graded analysis result
 * @param branding - Branding configuration
 * @param aiInsights - Optional AI-generated insights
 * @returns Complete HTML document string
 */
export function generateReportTemplate(
  result: GradedAnalysisResult,
  branding: BrandingConfig,
  aiInsights?: AIInsights | null
): string {
  const hostname = new URL(result.url).hostname;
  const reportTitle = branding.companyName
    ? `${branding.companyName} - Website Analysis Report`
    : 'Website Analysis Report';

  // Build category grades object (excluding overall)
  const categoryGrades: Record<string, typeof result.grades.seo> = {};
  for (const { key } of CATEGORIES) {
    categoryGrades[key] = result.grades[key as keyof typeof result.grades] as typeof result.grades.seo;
  }

  // Collect all findings for key findings section
  const allFindings = collectAllFindings(result);

  // Generate category sections
  const categorySections = CATEGORIES.map(({ key, title }) => {
    const categoryResult = result[key as keyof GradedAnalysisResult];
    const grade = result.grades[key as keyof typeof result.grades] as typeof result.grades.seo;

    // Skip if category analysis failed (null result)
    if (!categoryResult || typeof categoryResult !== 'object' || !('findings' in categoryResult)) {
      return `
        <section class="category-section" id="section-${key}">
          <div class="category-header">
            <h3 class="category-title">${escapeHtml(title)}</h3>
            <div class="category-grade-badge grade-f">
              <span class="letter">N/A</span>
            </div>
          </div>
          <div class="no-findings" style="color: var(--text-light); background: var(--bg-section);">
            Analysis unavailable for this category.
          </div>
        </section>
      `;
    }

    return generateCategorySection(
      key,
      title,
      grade,
      categoryResult.findings,
      categoryResult.recommendations
    );
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(reportTitle)} - ${escapeHtml(hostname)}</title>
  <style>
${generateStyles(branding)}
  </style>
</head>
<body>
  ${generateCoverPage(result.url, result.analyzedAt, result.grades.overall, branding)}

  <div class="report-container">
    ${generateStickyNav(branding, categoryGrades)}

    ${generateConsultantSection(branding)}

    ${generateTableOfContents(categoryGrades)}

    ${generateExecutiveSummary(result.grades.overall, categoryGrades, result.summary, result.url, aiInsights)}

    ${generateKeyFindings(categoryGrades, allFindings)}

    ${generateStrategicInsights(categoryGrades, allFindings, result.url, branding, aiInsights)}

    ${categorySections}

    ${generateFooter(branding, result.analyzedAt)}
  </div>
</body>
</html>`;
}
