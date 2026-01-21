/**
 * Reusable HTML components for report generation.
 * All components return HTML strings for template literal composition.
 */

import type { Finding, Recommendation, Severity } from '../../types/findings.js';
import type { LetterGrade, CategoryGrade, GradeResult } from '../../types/grades.js';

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
 * Get CSS variable name for a letter grade.
 */
function getGradeColor(grade: LetterGrade): string {
  const colors: Record<LetterGrade, string> = {
    A: 'var(--grade-a)',
    B: 'var(--grade-b)',
    C: 'var(--grade-c)',
    D: 'var(--grade-d)',
    F: 'var(--grade-f)',
  };
  return colors[grade];
}

/**
 * Generate a grade badge component.
 *
 * @param grade - Letter grade (A-F)
 * @param score - Numeric score (0-100)
 * @param small - Use smaller badge variant
 */
export function generateGradeBadge(
  grade: LetterGrade,
  score: number,
  small = false
): string {
  const sizeClass = small ? ' small' : '';
  return `
    <div class="grade-badge${sizeClass}" style="--grade-color: ${getGradeColor(grade)}">
      <span class="grade-letter">${grade}</span>
      <span class="grade-score">${score}%</span>
    </div>
  `;
}

/**
 * Generate a severity icon.
 */
export function generateSeverityIcon(severity: Severity): string {
  const icons: Record<Severity, { symbol: string; label: string }> = {
    error: { symbol: 'x', label: 'Error' },
    warning: { symbol: '!', label: 'Warning' },
    info: { symbol: 'i', label: 'Info' },
  };

  const { symbol, label } = icons[severity];
  return `<span class="severity-icon severity-${severity}" title="${label}">[${symbol}]</span>`;
}

/**
 * Generate a finding card.
 */
export function generateFindingCard(finding: Finding): string {
  const detailsHtml = finding.details
    ? `<div class="finding-details">${escapeHtml(finding.details)}</div>`
    : '';

  return `
    <div class="finding-card severity-${finding.severity}">
      ${generateSeverityIcon(finding.severity)}
      <div class="finding-content">
        <div class="finding-message">${escapeHtml(finding.message)}</div>
        ${detailsHtml}
      </div>
    </div>
  `;
}

/**
 * Generate a recommendation item.
 */
export function generateRecommendationItem(rec: Recommendation): string {
  const codeHtml = rec.codeExample
    ? `<pre class="code-example">${escapeHtml(rec.codeExample)}</pre>`
    : '';

  return `
    <div class="recommendation-item">
      <span class="recommendation-priority priority-${rec.priority}">${rec.priority}</span>
      <div class="recommendation-message">${escapeHtml(rec.message)}</div>
      ${codeHtml}
    </div>
  `;
}

/**
 * Generate findings list or "no findings" message.
 */
function generateFindingsList(findings: Finding[]): string {
  if (findings.length === 0) {
    return '<div class="no-findings">No issues found</div>';
  }
  return findings.map(generateFindingCard).join('');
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
      <h4>Recommendations</h4>
      ${recommendations.map(generateRecommendationItem).join('')}
    </div>
  `;
}

/**
 * Generate a category section with header, grade, findings, and recommendations.
 */
export function generateCategorySection(
  title: string,
  grade: CategoryGrade,
  findings: Finding[],
  recommendations: Recommendation[]
): string {
  return `
    <section class="category-section">
      <div class="category-header">
        <h3>${escapeHtml(title)}</h3>
        ${generateGradeBadge(grade.grade, grade.score, true)}
      </div>
      <div class="findings-list">
        ${generateFindingsList(findings)}
        ${generateRecommendationsSection(recommendations)}
      </div>
    </section>
  `;
}

/**
 * Format category name for display.
 */
function formatCategoryName(key: string): string {
  const names: Record<string, string> = {
    seo: 'SEO',
    performance: 'Performance',
    security: 'Security',
    mobile: 'Mobile',
    ux: 'UX',
    content: 'Content',
    bestPractices: 'Best Practices',
    responsiveness: 'Responsiveness',
    crawlability: 'Crawlability',
  };
  return names[key] || key;
}

/**
 * Generate executive summary with overall grade and category breakdown.
 */
export function generateExecutiveSummary(
  overall: GradeResult,
  categoryGrades: Record<string, CategoryGrade>,
  summary: { totalFindings: number; errors: number; warnings: number; infos: number }
): string {
  const categoryItems = Object.entries(categoryGrades)
    .map(([key, grade]) => `
      <div class="category-grade-item">
        ${generateGradeBadge(grade.grade, grade.score, true)}
        <span>${formatCategoryName(key)}</span>
      </div>
    `)
    .join('');

  return `
    <div class="executive-summary">
      <h2>Executive Summary</h2>
      <div class="summary-grid">
        <div class="overall-grade">
          ${generateGradeBadge(overall.grade, overall.score)}
          <div style="margin-top: 0.5rem; font-size: 0.875rem; color: var(--text-light);">Overall Score</div>
        </div>
        <div class="category-grades">
          ${categoryItems}
        </div>
      </div>
      <div class="summary-stats">
        <div class="stats-row">
          <span class="stat-error">Errors: ${summary.errors}</span>
          <span class="stat-warning">Warnings: ${summary.warnings}</span>
          <span class="stat-info">Info: ${summary.infos}</span>
          <span>Total: ${summary.totalFindings}</span>
        </div>
      </div>
    </div>
  `;
}
