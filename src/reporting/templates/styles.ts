/**
 * CSS styles for HTML report generation.
 * Supports branding customization via CSS variables.
 */

import type { BrandingConfig } from '../../types/config.js';

/**
 * Generate CSS styles for the report.
 *
 * @param branding - Branding configuration with optional custom colors
 * @returns CSS string to embed in report
 */
export function generateStyles(branding: BrandingConfig): string {
  const primaryColor = branding.primaryColor || '#2563eb';
  const secondaryColor = branding.secondaryColor || '#1e40af';

  return `
    :root {
      --primary: ${primaryColor};
      --secondary: ${secondaryColor};
      --grade-a: #22c55e;
      --grade-b: #84cc16;
      --grade-c: #eab308;
      --grade-d: #f97316;
      --grade-f: #ef4444;
      --error: #ef4444;
      --warning: #f59e0b;
      --info: #3b82f6;
      --text: #1f2937;
      --text-light: #6b7280;
      --bg: #ffffff;
      --bg-alt: #f9fafb;
      --border: #e5e7eb;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: var(--text);
      background: var(--bg);
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .report-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid var(--primary);
    }

    .report-header .logo {
      max-height: 48px;
      width: auto;
    }

    .report-header h1 {
      font-size: 1.5rem;
      color: var(--primary);
    }

    .report-meta {
      color: var(--text-light);
      font-size: 0.875rem;
      margin-bottom: 2rem;
    }

    .executive-summary {
      background: var(--bg-alt);
      border-radius: 0.5rem;
      padding: 1.5rem;
      margin-bottom: 2rem;
    }

    .executive-summary h2 {
      font-size: 1.25rem;
      margin-bottom: 1rem;
      color: var(--secondary);
    }

    .summary-grid {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 1.5rem;
      align-items: start;
    }

    .overall-grade {
      text-align: center;
    }

    .grade-badge {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--grade-color);
      color: white;
      font-weight: bold;
    }

    .grade-badge.small {
      width: 48px;
      height: 48px;
    }

    .grade-letter {
      font-size: 2rem;
      line-height: 1;
    }

    .grade-badge.small .grade-letter {
      font-size: 1.25rem;
    }

    .grade-score {
      font-size: 0.75rem;
      opacity: 0.9;
    }

    .category-grades {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 0.75rem;
    }

    .category-grade-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      background: var(--bg);
      border-radius: 0.25rem;
      border: 1px solid var(--border);
    }

    .category-grade-item span {
      font-size: 0.875rem;
    }

    .summary-stats {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
    }

    .stats-row {
      display: flex;
      gap: 1.5rem;
      font-size: 0.875rem;
    }

    .stat-error { color: var(--error); }
    .stat-warning { color: var(--warning); }
    .stat-info { color: var(--info); }

    .category-section {
      margin-bottom: 2rem;
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      overflow: hidden;
    }

    .category-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem;
      background: var(--bg-alt);
      border-bottom: 1px solid var(--border);
    }

    .category-header h3 {
      font-size: 1.125rem;
      color: var(--secondary);
    }

    .findings-list {
      padding: 1rem;
    }

    .finding-card {
      display: flex;
      gap: 0.75rem;
      padding: 0.75rem;
      margin-bottom: 0.5rem;
      background: var(--bg-alt);
      border-radius: 0.25rem;
      border-left: 3px solid var(--border);
    }

    .finding-card.severity-error { border-left-color: var(--error); }
    .finding-card.severity-warning { border-left-color: var(--warning); }
    .finding-card.severity-info { border-left-color: var(--info); }

    .severity-icon {
      font-weight: bold;
      font-family: monospace;
    }

    .severity-icon.severity-error { color: var(--error); }
    .severity-icon.severity-warning { color: var(--warning); }
    .severity-icon.severity-info { color: var(--info); }

    .finding-content {
      flex: 1;
    }

    .finding-message {
      font-size: 0.875rem;
      margin-bottom: 0.25rem;
    }

    .finding-details {
      font-size: 0.75rem;
      color: var(--text-light);
    }

    .recommendations-section {
      margin-top: 1rem;
      padding: 1rem;
      background: var(--bg-alt);
      border-radius: 0.25rem;
    }

    .recommendations-section h4 {
      font-size: 0.875rem;
      margin-bottom: 0.75rem;
      color: var(--secondary);
    }

    .recommendation-item {
      margin-bottom: 0.75rem;
      padding-left: 1rem;
      border-left: 2px solid var(--primary);
    }

    .recommendation-priority {
      font-size: 0.75rem;
      font-weight: bold;
      text-transform: uppercase;
    }

    .priority-high { color: var(--error); }
    .priority-medium { color: var(--warning); }
    .priority-low { color: var(--info); }

    .recommendation-message {
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .code-example {
      margin-top: 0.5rem;
      padding: 0.75rem;
      background: #1f2937;
      color: #f9fafb;
      border-radius: 0.25rem;
      font-family: 'Monaco', 'Consolas', monospace;
      font-size: 0.75rem;
      overflow-x: auto;
      white-space: pre-wrap;
    }

    .no-findings {
      padding: 1rem;
      color: var(--grade-a);
      font-weight: 500;
    }

    footer {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      text-align: center;
      font-size: 0.75rem;
      color: var(--text-light);
    }

    @media print {
      body {
        padding: 0;
      }
      .category-section {
        break-inside: avoid;
      }
    }
  `;
}
