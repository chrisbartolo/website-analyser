# Phase 4: Grading & Reporting - Research

**Researched:** 2026-01-21
**Domain:** Website grading algorithms, HTML report generation, JSON export for CI
**Confidence:** HIGH

## Summary

Phase 4 transforms raw analysis data into actionable grades and professional reports. Research reveals that **no external templating library is needed** - ES6 template literals are sufficient for HTML generation and avoid adding dependencies. The grading algorithm should follow industry patterns (similar to HubSpot Website Grader and Lighthouse) with percentage-based thresholds mapped to letter grades. JSON export should follow established patterns from Lighthouse CI for CI/CD integration.

Key findings:
1. **Grading**: Use percentage-based scoring with weighted categories, similar to HubSpot (4 categories worth different points totaling 100)
2. **HTML Generation**: Use ES6 template literals (no templating library needed) - project already uses this pattern
3. **Branding Config**: Use simple JSON config file (`.website-analyser.json` or `website-analyser.config.json`) - no need for cosmiconfig complexity
4. **JSON Export**: Follow Lighthouse CI output patterns with summary scores and detailed findings

**Primary recommendation:** Implement scoring by counting findings by severity, applying category weights, and mapping to A-F grades. Generate HTML using template literals with embedded CSS. Export JSON alongside HTML for programmatic access.

## Standard Stack

The established libraries/tools for this domain:

### Core (Already Installed - No New Dependencies)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js fs/promises | built-in | Write HTML/JSON files | No dependency needed |
| ES6 template literals | native | HTML template generation | Zero dependencies, TypeScript support |
| chalk | ^5.6.2 | Console grade colors | Already used in CLI |

### Supporting (Already Installed)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| path | built-in | File path construction | Output file naming |
| url | built-in | URL parsing for report titles | Extract hostname for report |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Template literals | EJS | EJS adds dependency, learning curve; literals are sufficient for static reports |
| Template literals | Handlebars | Same as EJS - overkill for single-file HTML output |
| Template literals | Eta | Faster than EJS but still unnecessary complexity |
| Simple JSON config | cosmiconfig | cosmiconfig is powerful but we only need one config file location |

**Installation:**
```bash
# No new dependencies required
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── grading/
│   ├── grader.ts              # GRADE-01, GRADE-02: Calculate category and overall grades
│   ├── thresholds.ts          # Grade threshold definitions (A-F boundaries)
│   └── index.ts
├── reporting/
│   ├── html-generator.ts      # RPT-01, RPT-02, RPT-03: Generate HTML report
│   ├── json-exporter.ts       # RPT-05: Export JSON results
│   ├── branding.ts            # RPT-04: Load branding config
│   ├── templates/
│   │   ├── styles.ts          # CSS styles as template literal
│   │   ├── components.ts      # Reusable HTML components
│   │   └── report.ts          # Main report template
│   └── index.ts
├── types/
│   ├── grades.ts              # Grade-related types
│   ├── config.ts              # Branding config types
│   └── index.ts               # Re-export all types
```

### Pattern 1: Percentage-Based Grading with Thresholds
**What:** Convert findings into percentage scores, then map to letter grades
**When to use:** GRADE-01, GRADE-02, GRADE-03
**Example:**
```typescript
// Source: Industry standard (similar to HubSpot, academic grading)
export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export interface GradeThresholds {
  A: number;  // >= 90
  B: number;  // >= 80
  C: number;  // >= 70
  D: number;  // >= 60
  // F: < 60
}

const DEFAULT_THRESHOLDS: GradeThresholds = {
  A: 90,
  B: 80,
  C: 70,
  D: 60,
};

export function scoreToGrade(score: number, thresholds = DEFAULT_THRESHOLDS): LetterGrade {
  if (score >= thresholds.A) return 'A';
  if (score >= thresholds.B) return 'B';
  if (score >= thresholds.C) return 'C';
  if (score >= thresholds.D) return 'D';
  return 'F';
}

// Category scoring based on findings
export function calculateCategoryScore(findings: Finding[]): number {
  const weights = { error: 10, warning: 3, info: 1 };
  const maxDeduction = 100;

  const deduction = findings.reduce((sum, f) => sum + weights[f.severity], 0);
  return Math.max(0, 100 - Math.min(deduction, maxDeduction));
}
```

### Pattern 2: Weighted Category Average for Overall Grade
**What:** Apply weights to each category for overall site grade
**When to use:** GRADE-02
**Example:**
```typescript
// Source: HubSpot Website Grader pattern (Performance: 30, Mobile: 30, SEO: 30, Security: 10)
export interface CategoryWeights {
  seo: number;
  performance: number;
  security: number;
  mobile: number;
  ux: number;
  content: number;
  bestPractices: number;
  responsiveness: number;
  crawlability: number;
}

// Weights should sum to 100 for percentage-based overall score
const DEFAULT_WEIGHTS: CategoryWeights = {
  seo: 15,
  performance: 20,
  security: 15,
  mobile: 10,
  ux: 10,
  content: 10,
  bestPractices: 10,
  responsiveness: 5,
  crawlability: 5,
};

export function calculateOverallScore(
  categoryScores: Record<string, number>,
  weights = DEFAULT_WEIGHTS
): number {
  let totalWeight = 0;
  let weightedSum = 0;

  for (const [category, weight] of Object.entries(weights)) {
    const score = categoryScores[category];
    if (score !== undefined && score !== null) {
      weightedSum += score * weight;
      totalWeight += weight;
    }
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
}
```

### Pattern 3: ES6 Template Literal HTML Generation
**What:** Generate HTML report using template literals with embedded CSS
**When to use:** RPT-01, RPT-02, RPT-03
**Example:**
```typescript
// Source: Native ES6 - project already uses this pattern
export function generateReportHtml(
  result: GradedAnalysisResult,
  branding: BrandingConfig
): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Website Analysis Report - ${result.url}</title>
  <style>
    ${generateStyles(branding)}
  </style>
</head>
<body>
  <header class="report-header">
    ${branding.logo ? `<img src="${branding.logo}" alt="${branding.companyName}" class="logo">` : ''}
    <h1>${branding.companyName || 'Website Analysis'} Report</h1>
  </header>

  <main>
    ${generateExecutiveSummary(result)}
    ${generateCategorySection('SEO', result.grades.seo, result.seo)}
    ${generateCategorySection('Performance', result.grades.performance, result.performance)}
    <!-- ... other categories ... -->
  </main>

  <footer>
    <p>Generated on ${result.analyzedAt.toISOString()}</p>
    ${branding.companyName ? `<p>${branding.companyName}</p>` : ''}
  </footer>
</body>
</html>`;
}

function generateStyles(branding: BrandingConfig): string {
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
    }
    /* ... rest of styles ... */
  `;
}
```

### Pattern 4: JSON Config File for Branding
**What:** Load branding configuration from JSON file
**When to use:** RPT-04
**Example:**
```typescript
// Config file: .website-analyser.json or website-analyser.config.json
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface BrandingConfig {
  companyName?: string;
  logo?: string;           // URL or file path
  primaryColor?: string;   // Hex color
  secondaryColor?: string; // Hex color
  footerText?: string;
}

const CONFIG_FILES = [
  '.website-analyser.json',
  'website-analyser.config.json',
];

export async function loadBrandingConfig(cwd: string = process.cwd()): Promise<BrandingConfig> {
  for (const filename of CONFIG_FILES) {
    try {
      const content = await readFile(join(cwd, filename), 'utf-8');
      return JSON.parse(content) as BrandingConfig;
    } catch {
      // File doesn't exist or is invalid, try next
    }
  }

  // Return empty config if no file found (use defaults)
  return {};
}
```

### Pattern 5: CI-Friendly JSON Export
**What:** Export results as JSON for programmatic access
**When to use:** RPT-05
**Example:**
```typescript
// Source: Lighthouse CI output pattern
export interface JsonReport {
  version: string;
  url: string;
  analyzedAt: string;
  summary: {
    overallGrade: LetterGrade;
    overallScore: number;
    categories: Record<string, {
      grade: LetterGrade;
      score: number;
      findingCount: number;
    }>;
    totalFindings: number;
    errors: number;
    warnings: number;
    infos: number;
  };
  grades: Record<string, { grade: LetterGrade; score: number }>;
  findings: Finding[];
  recommendations: Recommendation[];
  // Full analysis data for detailed processing
  details: AnalysisResult;
}

export async function exportJsonReport(
  result: GradedAnalysisResult,
  outputPath: string
): Promise<void> {
  const report: JsonReport = {
    version: '1.0.0',
    url: result.url,
    analyzedAt: result.analyzedAt.toISOString(),
    summary: {
      overallGrade: result.grades.overall.grade,
      overallScore: result.grades.overall.score,
      categories: Object.fromEntries(
        Object.entries(result.grades)
          .filter(([key]) => key !== 'overall')
          .map(([key, value]) => [key, {
            grade: value.grade,
            score: value.score,
            findingCount: result[key]?.findings?.length || 0,
          }])
      ),
      totalFindings: result.summary.totalFindings,
      errors: result.summary.errors,
      warnings: result.summary.warnings,
      infos: result.summary.infos,
    },
    grades: result.grades,
    findings: collectAllFindings(result),
    recommendations: collectAllRecommendations(result),
    details: result,
  };

  await writeFile(outputPath, JSON.stringify(report, null, 2));
}
```

### Anti-Patterns to Avoid
- **Over-engineering config loading**: Don't use cosmiconfig for a simple JSON config file - too much complexity
- **External templating for static reports**: EJS/Handlebars add dependencies and learning curve for simple HTML generation
- **Hardcoded thresholds**: Make grade boundaries and weights configurable for customization
- **Missing error handling in report generation**: Report generation failing should not crash the entire CLI

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Date formatting | Custom formatter | Date.toISOString() or result.analyzedAt.toLocaleString() | Built-in, consistent |
| Color contrast in report | Custom calculation | CSS variables with semantic colors | CSS handles dark/light modes |
| File writing | Custom buffering | fs/promises writeFile | Built-in, handles encoding |
| JSON serialization | Custom serializer | JSON.stringify with replacer | Handles Date objects, circular refs |
| URL hostname extraction | Regex parsing | new URL(url).hostname | Built-in, handles edge cases |

**Key insight:** Node.js built-ins handle most report generation needs. Focus on the domain logic (grading algorithm, report structure) not infrastructure.

## Common Pitfalls

### Pitfall 1: Inconsistent Severity-to-Score Mapping
**What goes wrong:** Different categories use different severity weights, making scores incomparable
**Why it happens:** Each analyzer developed independently
**How to avoid:** Centralize severity weight constants in a single module; apply uniformly
**Warning signs:** Same number of findings producing wildly different scores across categories

### Pitfall 2: Missing Category Data Handling
**What goes wrong:** If an analyzer fails (returns null), grading crashes or produces NaN
**Why it happens:** Not accounting for null category results
**How to avoid:** Check for null before scoring; exclude failed categories from weighted average
**Warning signs:** "NaN" appearing in grades or scores

### Pitfall 3: HTML Injection in Report
**What goes wrong:** Finding messages containing HTML break report layout
**Why it happens:** Directly interpolating user-influenced strings into HTML
**How to avoid:** Escape HTML entities in all dynamic content
**Warning signs:** Report layout broken by pages with unusual content

### Pitfall 4: Grade Inflation from Empty Categories
**What goes wrong:** Categories with no findings get 100% score, inflating overall grade
**Why it happens:** Zero findings = zero deduction = perfect score
**How to avoid:** Consider a "data quality" check - if category has too few findings, it might indicate incomplete analysis
**Warning signs:** Sites with obvious issues getting A grades

### Pitfall 5: JSON Export Breaking on Circular References
**What goes wrong:** JSON.stringify fails if analysis result has circular references
**Why it happens:** Some objects (Page, Browser) have circular structure
**How to avoid:** Create a clean export object without Puppeteer objects; use replacer function if needed
**Warning signs:** "TypeError: Converting circular structure to JSON"

### Pitfall 6: Report File Overwriting
**What goes wrong:** Multiple scans overwrite each other's reports
**Why it happens:** Using static filename like "report.html"
**How to avoid:** Include timestamp or URL-based unique identifier in filename
**Warning signs:** User loses previous scan results

## Code Examples

Verified patterns from official sources and existing codebase:

### Grading Type Definitions
```typescript
// Source: New types for grading system
export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';
export type Severity = 'error' | 'warning' | 'info';

export interface GradeResult {
  grade: LetterGrade;
  score: number;  // 0-100
}

export interface CategoryGrade extends GradeResult {
  findingCount: number;
  errors: number;
  warnings: number;
  infos: number;
}

export interface GradedAnalysisResult extends AnalysisResult {
  grades: {
    overall: GradeResult;
    seo: CategoryGrade;
    performance: CategoryGrade;
    security: CategoryGrade;
    mobile: CategoryGrade;
    ux: CategoryGrade;
    content: CategoryGrade;
    bestPractices: CategoryGrade;
    responsiveness: CategoryGrade;
    crawlability: CategoryGrade;
  };
}
```

### HTML Escaping Utility
```typescript
// Source: Standard HTML escaping pattern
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
```

### Report Filename Generation
```typescript
// Source: Common pattern for unique filenames
export function generateReportFilename(url: string, extension: string): string {
  const hostname = new URL(url).hostname.replace(/\./g, '-');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `report-${hostname}-${timestamp}.${extension}`;
}
```

### Grade Badge Component
```typescript
// Source: Visual component for grades
export function generateGradeBadge(grade: LetterGrade, score: number): string {
  const gradeColors: Record<LetterGrade, string> = {
    A: 'var(--grade-a)',
    B: 'var(--grade-b)',
    C: 'var(--grade-c)',
    D: 'var(--grade-d)',
    F: 'var(--grade-f)',
  };

  return `
    <div class="grade-badge" style="--grade-color: ${gradeColors[grade]}">
      <span class="grade-letter">${grade}</span>
      <span class="grade-score">${score}%</span>
    </div>
  `;
}
```

### Severity Icon Component
```typescript
// Source: Matches existing CLI severity display pattern
export function generateSeverityIcon(severity: Severity): string {
  const icons: Record<Severity, { symbol: string; color: string; label: string }> = {
    error: { symbol: 'x', color: 'var(--error)', label: 'Error' },
    warning: { symbol: '!', color: 'var(--warning)', label: 'Warning' },
    info: { symbol: 'i', color: 'var(--info)', label: 'Info' },
  };

  const { symbol, color, label } = icons[severity];
  return `<span class="severity-icon severity-${severity}" style="color: ${color}" title="${label}">[${symbol}]</span>`;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Server-rendered reports | Static HTML export | Always | CLI tools don't need servers |
| EJS/Pug templates | ES6 template literals | ES6 (2015) | Zero dependencies for templating |
| XML config files | JSON config | 2010s | Simpler parsing, better TypeScript support |
| CSV export | JSON export | CI/CD era | Better structure, easy to parse in pipelines |
| Fixed grading scales | Configurable thresholds | Customization trend | Different clients have different standards |

**Deprecated/outdated:**
- Complex templating engines for static HTML: Use template literals
- YAML config without schema validation: Use JSON with TypeScript types
- Console-only output: Always provide file export for sharing

## Open Questions

Things that couldn't be fully resolved:

1. **Optimal category weights**
   - What we know: HubSpot uses 30/30/30/10 for 4 categories; we have 9 categories
   - What's unclear: Which categories matter most for "professional client audits"
   - Recommendation: Start with proposed weights (Performance=20, SEO/Security=15 each, others=10 or 5); make configurable

2. **Findings-to-score algorithm tuning**
   - What we know: errors=10, warnings=3, info=1 deduction is a starting point
   - What's unclear: Will this produce meaningful grade distribution in practice?
   - Recommendation: Implement, then tune based on real-world results; consider max deduction per category

3. **Report visual design**
   - What we know: Need professional appearance, branding support
   - What's unclear: Exact CSS styling, responsive breakpoints for printed reports
   - Recommendation: Start with clean, minimal design; iterate based on feedback

4. **Logo handling**
   - What we know: Config should accept logo
   - What's unclear: URL vs local file path, image embedding vs linking
   - Recommendation: Support URL only initially; can add base64 embedding later

## Sources

### Primary (HIGH confidence)
- Existing codebase patterns: `src/cli/index.ts` (CLI output), `src/types/findings.ts` (Finding/Recommendation types)
- Lighthouse runner: `src/analyzers/performance/lighthouse-runner.ts` (threshold patterns, findings generation)
- Node.js documentation: fs/promises for file operations

### Secondary (MEDIUM confidence)
- [HubSpot Website Grader](https://www.hubspot.com/website-grader) - 4-category weighting (30/30/30/10)
- [Lighthouse CI GitHub Action](https://github.com/treosh/lighthouse-ci-action) - JSON output patterns
- [EJS vs Template Literals](https://www.geeksforgeeks.org/html/what-are-the-pros-cons-of-ejs-for-node-js-templating/) - Templating comparison

### Tertiary (LOW confidence)
- Academic grading scales (A=90+, B=80+, etc.) - general percentage thresholds
- [cosmiconfig](https://github.com/cosmiconfig/cosmiconfig) - config loading (not recommended for this use case)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing built-ins, no new dependencies
- Grading algorithm: HIGH - Well-established patterns, similar to Lighthouse/HubSpot
- HTML generation: HIGH - Template literals are standard, already used in project
- JSON export: HIGH - Straightforward file writing, Lighthouse CI pattern
- Branding config: MEDIUM - Simple JSON file, may need iteration on schema
- Visual design: MEDIUM - Will need iteration based on client feedback

**Research date:** 2026-01-21
**Valid until:** 2026-02-21 (30 days - stable domain)

## Requirement Coverage Summary

| Req | Method | Confidence | Notes |
|-----|--------|------------|-------|
| GRADE-01 | findings-to-percentage scoring | HIGH | Centralized threshold module |
| GRADE-02 | Weighted average of category scores | HIGH | Configurable weights |
| GRADE-03 | Already implemented in Finding type | HIGH | severity: error/warning/info |
| RPT-01 | ES6 template literals + fs/promises | HIGH | No templating library needed |
| RPT-02 | Executive summary component | HIGH | Grade badges + summary stats |
| RPT-03 | Recommendation section with codeExample | HIGH | Already in Recommendation type |
| RPT-04 | JSON config file loading | HIGH | Simple fs.readFile |
| RPT-05 | JSON.stringify + file write | HIGH | Lighthouse CI pattern |
