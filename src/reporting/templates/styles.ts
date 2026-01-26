/**
 * Premium CSS styles for HTML report generation.
 * Designed for professional consultant-quality reports.
 */

import type { BrandingConfig } from '../../types/config.js';

/**
 * Generate premium CSS styles for the report.
 *
 * @param branding - Branding configuration with optional custom colors
 * @returns CSS string to embed in report
 */
export function generateStyles(branding: BrandingConfig): string {
  const primaryColor = branding.primaryColor || '#1e3a5f';
  const secondaryColor = branding.secondaryColor || '#2d5a87';
  const accentColor = branding.accentColor || '#c9a227';

  return `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

    :root {
      --primary: ${primaryColor};
      --secondary: ${secondaryColor};
      --accent: ${accentColor};
      --grade-a: #0d7377;
      --grade-a-bg: #e6f4f4;
      --grade-b: #14919b;
      --grade-b-bg: #e8f6f7;
      --grade-c: #c9a227;
      --grade-c-bg: #fdf8e8;
      --grade-d: #d97706;
      --grade-d-bg: #fef3e2;
      --grade-f: #be123c;
      --grade-f-bg: #fce8ec;
      --error: #be123c;
      --error-bg: #fce8ec;
      --warning: #c9a227;
      --warning-bg: #fdf8e8;
      --info: #2d5a87;
      --info-bg: #e8f0f7;
      --success: #0d7377;
      --text: #1a1a2e;
      --text-secondary: #4a5568;
      --text-light: #718096;
      --bg: #ffffff;
      --bg-warm: #fdfcfa;
      --bg-section: #f8f7f5;
      --border: #e8e6e1;
      --border-light: #f0eeea;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-weight: 400;
      line-height: 1.7;
      color: var(--text);
      background: var(--bg-warm);
      font-size: 15px;
      -webkit-font-smoothing: antialiased;
    }

    /* Cover Page */
    .cover-page {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 4rem 2rem;
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      color: white;
      position: relative;
      overflow: hidden;
    }

    .cover-page::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
      opacity: 0.5;
    }

    .cover-content {
      position: relative;
      z-index: 1;
      max-width: 700px;
    }

    .cover-logo {
      max-height: 80px;
      margin-bottom: 2rem;
      filter: brightness(0) invert(1);
    }

    .cover-company {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.25rem;
      font-weight: 500;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      margin-bottom: 0.5rem;
      opacity: 0.9;
    }

    .cover-tagline {
      font-size: 0.9rem;
      font-weight: 300;
      letter-spacing: 0.1em;
      margin-bottom: 3rem;
      opacity: 0.8;
    }

    .cover-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 3rem;
      font-weight: 600;
      line-height: 1.2;
      margin-bottom: 1rem;
    }

    .cover-subtitle {
      font-size: 1.1rem;
      font-weight: 300;
      opacity: 0.9;
      margin-bottom: 3rem;
    }

    .cover-url {
      font-family: 'JetBrains Mono', monospace;
      font-size: 1rem;
      padding: 0.75rem 2rem;
      background: rgba(255,255,255,0.15);
      border-radius: 50px;
      margin-bottom: 3rem;
      backdrop-filter: blur(10px);
    }

    .cover-date {
      font-size: 0.9rem;
      opacity: 0.7;
    }

    .cover-grade {
      margin-top: 3rem;
    }

    .cover-grade-badge {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      padding: 1.5rem 2.5rem;
      background: rgba(255,255,255,0.95);
      border-radius: 1rem;
      color: var(--primary);
    }

    .cover-grade-label {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      margin-bottom: 0.25rem;
      opacity: 0.7;
    }

    .cover-grade-value {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 4rem;
      font-weight: 700;
      line-height: 1;
    }

    .cover-grade-score {
      font-size: 1rem;
      font-weight: 500;
      margin-top: 0.25rem;
    }

    /* Sticky Navigation */
    .sticky-nav {
      position: sticky;
      top: 0;
      z-index: 100;
      background: var(--bg);
      border-bottom: 1px solid var(--border);
      padding: 0.75rem 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    .sticky-nav-brand {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 600;
      color: var(--primary);
      font-size: 0.9rem;
    }

    .sticky-nav-links {
      display: flex;
      gap: 0.25rem;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .sticky-nav-links a {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.75rem;
      padding: 0.35rem 0.6rem;
      border-radius: 4px;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .sticky-nav-links a:hover {
      background: var(--bg-section);
      color: var(--primary);
    }

    .sticky-nav-links a.active {
      background: var(--primary);
      color: white;
    }

    /* Main Container */
    .report-container {
      max-width: 900px;
      margin: 0 auto;
      background: var(--bg);
      box-shadow: 0 0 60px rgba(0,0,0,0.08);
    }

    /* Consultant Section */
    .consultant-section {
      padding: 3rem 4rem;
      background: var(--bg-section);
      border-bottom: 1px solid var(--border);
    }

    .consultant-intro {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.5rem;
      font-weight: 500;
      color: var(--primary);
      margin-bottom: 1.5rem;
    }

    .consultant-card {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .consultant-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 2rem;
      font-weight: 600;
    }

    .consultant-info h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .consultant-info .title {
      color: var(--accent);
      font-weight: 500;
      margin-bottom: 0.5rem;
    }

    .consultant-contact {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .consultant-contact a {
      color: var(--secondary);
      text-decoration: none;
    }

    /* Table of Contents */
    .toc-section {
      padding: 3rem 4rem;
      border-bottom: 1px solid var(--border);
    }

    .section-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--primary);
      margin-bottom: 2rem;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .section-title::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--border);
    }

    .toc-list {
      list-style: none;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem 2rem;
    }

    .toc-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .toc-item a {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.95rem;
      transition: color 0.2s;
    }

    .toc-item a:hover {
      color: var(--primary);
    }

    .toc-grade {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      min-width: 2.5rem;
      text-align: center;
    }

    .toc-grade.grade-a { background: var(--grade-a-bg); color: var(--grade-a); }
    .toc-grade.grade-b { background: var(--grade-b-bg); color: var(--grade-b); }
    .toc-grade.grade-c { background: var(--grade-c-bg); color: var(--grade-c); }
    .toc-grade.grade-d { background: var(--grade-d-bg); color: var(--grade-d); }
    .toc-grade.grade-f { background: var(--grade-f-bg); color: var(--grade-f); }

    /* Executive Summary */
    .executive-summary {
      padding: 3rem 4rem;
      border-bottom: 1px solid var(--border);
    }

    .summary-intro {
      font-size: 1.1rem;
      line-height: 1.8;
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    .summary-content {
      margin-bottom: 2rem;
    }

    .summary-paragraph {
      font-size: 1.05rem;
      line-height: 1.9;
      color: var(--text-secondary);
      margin-bottom: 1.25rem;
    }

    .summary-paragraph:last-child {
      margin-bottom: 0;
    }

    .key-takeaways {
      background: var(--bg-section);
      border-radius: 0.75rem;
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
      border-left: 4px solid var(--accent);
    }

    .takeaways-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1rem;
      font-weight: 600;
      color: var(--primary);
      margin-bottom: 1rem;
    }

    .takeaways-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .takeaways-list li {
      position: relative;
      padding-left: 1.5rem;
      margin-bottom: 0.75rem;
      font-size: 0.95rem;
      color: var(--text-secondary);
    }

    .takeaways-list li::before {
      content: '→';
      position: absolute;
      left: 0;
      color: var(--accent);
      font-weight: 600;
    }

    .takeaways-list li:last-child {
      margin-bottom: 0;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: 200px 1fr;
      gap: 3rem;
      margin-bottom: 2rem;
    }

    .overall-grade-card {
      text-align: center;
      padding: 2rem;
      background: var(--bg-section);
      border-radius: 1rem;
      border: 1px solid var(--border);
    }

    .overall-grade-card .grade-label {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-light);
      margin-bottom: 1rem;
    }

    .grade-circle {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      border: 4px solid currentColor;
    }

    .grade-circle.grade-a { color: var(--grade-a); background: var(--grade-a-bg); }
    .grade-circle.grade-b { color: var(--grade-b); background: var(--grade-b-bg); }
    .grade-circle.grade-c { color: var(--grade-c); background: var(--grade-c-bg); }
    .grade-circle.grade-d { color: var(--grade-d); background: var(--grade-d-bg); }
    .grade-circle.grade-f { color: var(--grade-f); background: var(--grade-f-bg); }

    .grade-circle .letter {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 3.5rem;
      font-weight: 700;
      line-height: 1;
    }

    .grade-circle .score {
      font-size: 1rem;
      font-weight: 600;
    }

    .grade-meaning {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .category-grades-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
    }

    .category-grade-card {
      padding: 1rem;
      background: var(--bg-section);
      border-radius: 0.5rem;
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .category-grade-letter {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.5rem;
      font-weight: 700;
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .category-grade-letter.grade-a { background: var(--grade-a-bg); color: var(--grade-a); }
    .category-grade-letter.grade-b { background: var(--grade-b-bg); color: var(--grade-b); }
    .category-grade-letter.grade-c { background: var(--grade-c-bg); color: var(--grade-c); }
    .category-grade-letter.grade-d { background: var(--grade-d-bg); color: var(--grade-d); }
    .category-grade-letter.grade-f { background: var(--grade-f-bg); color: var(--grade-f); }

    .category-grade-info {
      flex: 1;
    }

    .category-grade-name {
      font-weight: 600;
      font-size: 0.9rem;
    }

    .category-grade-score {
      font-size: 0.8rem;
      color: var(--text-light);
    }

    /* Key Findings */
    .key-findings {
      padding: 3rem 4rem;
      background: var(--bg-section);
      border-bottom: 1px solid var(--border);
    }

    .key-points-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }

    .key-point-card {
      padding: 1.5rem;
      background: var(--bg);
      border-radius: 0.75rem;
      border: 1px solid var(--border);
    }

    .key-point-card.priority-critical {
      border-left: 4px solid var(--error);
    }

    .key-point-card.priority-important {
      border-left: 4px solid var(--warning);
    }

    .key-point-card.priority-positive {
      border-left: 4px solid var(--success);
    }

    .key-point-label {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 0.5rem;
    }

    .key-point-label.critical { color: var(--error); }
    .key-point-label.important { color: var(--warning); }
    .key-point-label.positive { color: var(--success); }

    .key-point-title {
      font-weight: 600;
      font-size: 1rem;
      margin-bottom: 0.5rem;
    }

    .key-point-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    /* Stats Bar */
    .stats-bar {
      display: flex;
      justify-content: center;
      gap: 3rem;
      padding: 1.5rem 4rem;
      background: var(--primary);
      color: white;
    }

    .stat-item {
      text-align: center;
    }

    .stat-value {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 2rem;
      font-weight: 700;
    }

    .stat-label {
      font-size: 0.75rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      opacity: 0.8;
    }

    /* Category Sections */
    .category-section {
      padding: 3rem 4rem;
      border-bottom: 1px solid var(--border);
    }

    .category-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid var(--border-light);
    }

    .category-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--primary);
    }

    .category-grade-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1rem;
      border-radius: 50px;
      font-weight: 600;
    }

    .category-grade-badge.grade-a { background: var(--grade-a-bg); color: var(--grade-a); }
    .category-grade-badge.grade-b { background: var(--grade-b-bg); color: var(--grade-b); }
    .category-grade-badge.grade-c { background: var(--grade-c-bg); color: var(--grade-c); }
    .category-grade-badge.grade-d { background: var(--grade-d-bg); color: var(--grade-d); }
    .category-grade-badge.grade-f { background: var(--grade-f-bg); color: var(--grade-f); }

    .category-grade-badge .letter {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.25rem;
    }

    .category-grade-badge .score {
      font-size: 0.85rem;
      opacity: 0.8;
    }

    /* Findings */
    .findings-container {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .finding-card {
      display: flex;
      gap: 1rem;
      padding: 1.25rem;
      background: var(--bg-section);
      border-radius: 0.5rem;
      border: 1px solid var(--border);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .finding-card:hover {
      transform: translateX(4px);
    }

    .finding-severity {
      width: 4px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .finding-severity.error { background: var(--error); }
    .finding-severity.warning { background: var(--warning); }
    .finding-severity.info { background: var(--info); }

    .finding-content {
      flex: 1;
    }

    .finding-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
    }

    .finding-badge {
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 0.2rem 0.5rem;
      border-radius: 3px;
    }

    .finding-badge.error { background: var(--error-bg); color: var(--error); }
    .finding-badge.warning { background: var(--warning-bg); color: var(--warning); }
    .finding-badge.info { background: var(--info-bg); color: var(--info); }

    .finding-message {
      font-weight: 500;
      font-size: 0.95rem;
    }

    .finding-details {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin-top: 0.5rem;
    }

    /* Recommendations */
    .recommendations-section {
      margin-top: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      border-radius: 0.75rem;
      color: white;
    }

    .recommendations-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.1rem;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .recommendation-item {
      padding: 1rem;
      background: rgba(255,255,255,0.1);
      border-radius: 0.5rem;
      margin-bottom: 0.75rem;
      backdrop-filter: blur(10px);
    }

    .recommendation-item:last-child {
      margin-bottom: 0;
    }

    .recommendation-priority {
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 0.15rem 0.4rem;
      border-radius: 3px;
      background: rgba(255,255,255,0.2);
      margin-right: 0.5rem;
    }

    .recommendation-message {
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .code-example {
      margin-top: 0.75rem;
      padding: 1rem;
      background: rgba(0,0,0,0.3);
      border-radius: 0.375rem;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.8rem;
      overflow-x: auto;
      white-space: pre-wrap;
    }

    .no-findings {
      padding: 2rem;
      text-align: center;
      color: var(--success);
      background: var(--grade-a-bg);
      border-radius: 0.5rem;
    }

    .no-findings-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }

    /* Strategic Insights Section */
    .strategic-insights {
      padding: 3rem 4rem;
      background: linear-gradient(135deg, #fdfcfa 0%, #f5f3ef 100%);
      border-bottom: 1px solid var(--border);
    }

    .insights-intro {
      font-size: 1.05rem;
      line-height: 1.8;
      color: var(--text-secondary);
      margin-bottom: 2rem;
      font-style: italic;
      border-left: 3px solid var(--accent);
      padding-left: 1.5rem;
    }

    .insight-cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }

    .insight-card {
      background: var(--bg);
      border-radius: 0.75rem;
      padding: 1.75rem;
      border: 1px solid var(--border);
      position: relative;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .insight-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.08);
    }

    .insight-card.highlight {
      border-color: var(--accent);
      background: linear-gradient(135deg, #fffdf5 0%, #fff 100%);
    }

    .insight-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
      font-size: 1.5rem;
    }

    .insight-card.highlight .insight-icon {
      background: linear-gradient(135deg, var(--accent), #d4a84b);
    }

    .insight-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--primary);
      margin-bottom: 0.75rem;
    }

    .insight-text {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.7;
      margin-bottom: 1rem;
    }

    .insight-business-impact {
      font-size: 0.85rem;
      color: var(--text-secondary);
      background: rgba(201, 162, 39, 0.1);
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      margin: 1rem 0;
      border-left: 3px solid var(--accent);
    }

    .insight-business-impact strong {
      color: var(--accent);
    }

    .insight-impact {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.35rem 0.75rem;
      border-radius: 50px;
      background: var(--grade-a-bg);
      color: var(--grade-a);
    }

    .insight-impact.critical {
      background: var(--error-bg);
      color: var(--error);
    }

    .insight-impact.high {
      background: var(--warning-bg);
      color: var(--warning);
    }

    .insight-impact.medium {
      background: var(--info-bg);
      color: var(--info);
    }

    .consultant-note {
      margin-top: 2rem;
      padding: 1.5rem;
      background: var(--bg);
      border-radius: 0.75rem;
      border: 1px solid var(--border);
      display: flex;
      gap: 1.25rem;
      align-items: flex-start;
    }

    .consultant-note-avatar {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 600;
      flex-shrink: 0;
    }

    .consultant-note-content {
      flex: 1;
    }

    .consultant-note-header {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--primary);
    }

    .consultant-note-text {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.7;
    }

    /* Footer */
    .report-footer {
      padding: 3rem 4rem;
      background: var(--bg-section);
      text-align: center;
    }

    .footer-logo {
      max-height: 40px;
      margin-bottom: 1rem;
      opacity: 0.6;
    }

    .footer-company {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--primary);
      margin-bottom: 0.25rem;
    }

    .footer-tagline {
      font-size: 0.85rem;
      color: var(--text-light);
      margin-bottom: 1rem;
    }

    .footer-text {
      font-size: 0.8rem;
      color: var(--text-light);
    }

    .footer-divider {
      width: 60px;
      height: 2px;
      background: var(--accent);
      margin: 1.5rem auto;
    }

    .footer-disclaimer {
      font-size: 0.75rem;
      color: var(--text-light);
      max-width: 600px;
      margin: 0 auto;
      line-height: 1.6;
    }

    /* Print Styles */
    @media print {
      body {
        background: white;
      }

      .cover-page {
        min-height: auto;
        page-break-after: always;
      }

      .report-container {
        box-shadow: none;
      }

      .category-section {
        page-break-inside: avoid;
      }

      .finding-card {
        break-inside: avoid;
      }
    }

    /* Responsive */
    @media (max-width: 768px) {
      .cover-title {
        font-size: 2rem;
      }

      .report-container {
        margin: 0;
      }

      .sticky-nav {
        padding: 0.5rem 1rem;
        flex-direction: column;
        gap: 0.5rem;
      }

      .sticky-nav-links {
        justify-content: center;
      }

      .consultant-section,
      .toc-section,
      .executive-summary,
      .key-findings,
      .strategic-insights,
      .category-section,
      .report-footer {
        padding: 2rem;
      }

      .toc-list {
        grid-template-columns: 1fr;
      }

      .summary-grid {
        grid-template-columns: 1fr;
      }

      .category-grades-grid {
        grid-template-columns: 1fr;
      }

      .key-points-grid {
        grid-template-columns: 1fr;
      }

      .insight-cards {
        grid-template-columns: 1fr;
      }

      .stats-bar {
        flex-wrap: wrap;
        gap: 1.5rem;
      }

      .consultant-note {
        flex-direction: column;
        text-align: center;
      }
    }
  `;
}
