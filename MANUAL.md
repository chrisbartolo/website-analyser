# Website Analyser - Instruction Manual

This manual provides detailed instructions for installing, configuring, and using the Website Analyser tool.

## Table of Contents

1. [Installation](#installation)
2. [Running Your First Analysis](#running-your-first-analysis)
3. [Command Line Options](#command-line-options)
4. [Configuring AI-Powered Insights](#configuring-ai-powered-insights)
5. [Configuring Branding](#configuring-branding)
6. [Understanding the Report](#understanding-the-report)
7. [Analysis Categories Explained](#analysis-categories-explained)
8. [Interpreting Grades](#interpreting-grades)
9. [Common Issues and Solutions](#common-issues-and-solutions)
10. [CI/CD Integration](#cicd-integration)
11. [Best Practices](#best-practices)

---

## Installation

### Prerequisites

Before installing Website Analyser, ensure you have:

- **Node.js** version 18.x or higher
- **npm** version 9.x or higher
- A stable internet connection (for analyzing live websites)
- (Optional) Anthropic API key for AI-powered insights

To check your versions:

```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

### Step-by-Step Installation

1. **Clone or download the repository**

   ```bash
   git clone https://github.com/your-org/website-analyser.git
   cd website-analyser
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

   This installs all required packages including Puppeteer (which downloads a compatible Chromium browser).

3. **Build the project**

   ```bash
   npm run build
   ```

   This compiles the TypeScript source code to JavaScript in the `dist/` directory.

4. **Set up environment (optional but recommended)**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` to add your Anthropic API key for AI-powered insights.

5. **Verify installation**

   ```bash
   node dist/cli/index.js --help
   ```

   You should see the help output with available options.

### Optional: Global Installation

To run `website-analyser` from anywhere:

```bash
npm link
```

Then you can use:

```bash
website-analyser https://example.com
```

---

## Running Your First Analysis

### Basic Analysis

Run a simple analysis with default settings:

```bash
node dist/cli/index.js https://example.com
```

This will:
1. Launch a headless browser
2. Navigate to the URL
3. Run all 9 analysis categories
4. Generate AI-powered insights (if API key configured)
5. Calculate grades
6. Save an HTML report to `./reports/`

### Specifying Output Directory

```bash
node dist/cli/index.js https://example.com --output ./my-audits
```

The directory will be created if it doesn't exist.

### Choosing Output Format

**HTML only (default):**
```bash
node dist/cli/index.js https://example.com --format html
```

**JSON only:**
```bash
node dist/cli/index.js https://example.com --format json
```

**Both formats:**
```bash
node dist/cli/index.js https://example.com --format both
```

---

## Command Line Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--output <dir>` | `-o` | Output directory for reports | `./reports` |
| `--format <type>` | `-f` | Output format: `html`, `json`, or `both` | `html` |
| `--depth <number>` | `-d` | Crawl depth (reserved for future use) | `1` |
| `--help` | `-h` | Display help information | - |

### Examples

```bash
# Full example with all options
node dist/cli/index.js https://mysite.com -o ./audits -f both

# Short form
node dist/cli/index.js https://mysite.com -o ./audits -f json
```

---

## Configuring AI-Powered Insights

Website Analyser can use Claude AI to generate personalized executive summaries and strategic recommendations that feel like they were written by a high-end consultant.

### Setting Up the API Key

1. **Get an API key** from [Anthropic Console](https://console.anthropic.com/)

2. **Create environment file**

   ```bash
   cp .env.example .env
   ```

3. **Edit `.env`** and add your key:

   ```
   ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
   ```

4. **Run analysis** - AI insights will be generated automatically

### What AI Insights Include

When configured, reports include:

- **Personalized Executive Summary**: Prose narrative (not bullet points) that sounds like a consultant wrote it
- **Key Takeaways**: Prioritized insights specific to the analyzed website
- **Strategic Recommendations**: Business-focused suggestions with impact analysis, such as:
  - "Add a WhatsApp chat widget to capture leads"
  - "Implement a floating booking CTA"
  - Specific performance and security improvements
- **Category Insights**: Tailored commentary for each analysis category
- **Closing Note**: Personalized message from the consultant

### Without AI (Fallback Mode)

If no API key is set, the tool automatically uses intelligent fallback content:
- Template-based executive summary using analysis data
- Pre-written strategic recommendations based on common issues found
- All technical findings and grades still included

You'll see this message in the console:
```
ANTHROPIC_API_KEY not set - using fallback content
```

### API Usage and Costs

- Each report generates one API call to Claude
- Typical usage: ~2,000 input tokens, ~1,000 output tokens
- Cost per report: approximately $0.01-0.03 USD
- The tool uses `claude-sonnet-4-20250514` for optimal quality/cost balance

---

## Configuring Branding

Customize reports with your company branding by creating a configuration file.

### Creating a Config File

Create `.website-analyser.json` in your working directory:

```json
{
  "companyName": "Your Agency Name",
  "consultantName": "Your Name",
  "consultantTitle": "Digital Strategy Consultant",
  "consultantEmail": "you@yoursite.com",
  "consultantPhone": "+1 234 567 8900",
  "logo": "https://yoursite.com/logo.png",
  "primaryColor": "#1e3a5f",
  "secondaryColor": "#2d5a87",
  "accentColor": "#c9a227",
  "tagline": "Digital Excellence, Delivered",
  "footerText": "Thank you for trusting Your Agency with your digital presence."
}
```

### Configuration Options

| Option | Type | Description |
|--------|------|-------------|
| `companyName` | string | Displayed in report header, cover page, and title |
| `consultantName` | string | Name shown in "Prepared by" section and consultant note |
| `consultantTitle` | string | Title/role displayed under consultant name |
| `consultantEmail` | string | Contact email in consultant section |
| `consultantPhone` | string | Contact phone in consultant section |
| `logo` | string | URL to your logo image (PNG, JPG, or SVG) |
| `primaryColor` | string | Hex color for primary elements (e.g., `#1e3a5f`) |
| `secondaryColor` | string | Hex color for secondary elements (e.g., `#2d5a87`) |
| `accentColor` | string | Hex color for highlights and accents (e.g., `#c9a227`) |
| `tagline` | string | Company tagline shown on cover page |
| `footerText` | string | Custom text displayed in report footer |

### Logo Recommendations

- Use a URL accessible from where the report will be viewed
- Recommended dimensions: 200x50 pixels (or similar aspect ratio)
- Supported formats: PNG, JPG, SVG
- For local files, use a data URI or host the image
- Logo appears on the cover page (white/inverted) and navigation bar

### Color Selection

Colors should be valid hex codes. Invalid colors are ignored with a warning.

**Good examples:**
- `#1e3a5f` (deep blue - professional)
- `#c9a227` (gold - premium accent)
- `#0d7377` (teal - modern)

**What not to use:**
- `blue` (color names not supported)
- `rgb(37, 99, 235)` (RGB not supported)
- `2563eb` (missing # prefix)

### Config File Location

The tool searches for config files in this order:
1. `.website-analyser.json`
2. `website-analyser.config.json`

The first file found is used. If no config file exists, default styling is applied.

---

## Understanding the Report

### HTML Report Structure

The premium HTML report contains these sections:

#### 1. Cover Page
- Full-page branded design with gradient background
- Company logo and tagline
- Report title and analyzed URL
- Overall grade displayed prominently
- Analysis date

#### 2. Sticky Navigation Bar
- Fixed at top when scrolling
- Quick links to all sections
- Category grades displayed as badges
- Company branding

#### 3. Consultant Section
- "Prepared by" with consultant name and title
- Contact information
- Professional avatar/initials

#### 4. Table of Contents
- Clickable links to each section
- Grade indicators for each category

#### 5. Executive Summary
- AI-generated or fallback narrative summary
- Key takeaways (bullet points)
- Overall grade with visual indicator
- All category grades in a grid
- Finding statistics (errors, warnings, info)

#### 6. Key Findings
- Top critical issues requiring attention
- Strengths and well-performing areas
- Visual priority indicators

#### 7. Strategic Recommendations
- Business-focused insights (not just technical)
- Impact analysis for each recommendation
- Priority levels (critical, high, medium)
- Consultant's personal note

#### 8. Category Sections
Each of the 9 categories includes:
- Category name and grade badge
- AI-generated category insight (when available)
- List of findings with severity indicators
- Actionable recommendations

#### 9. Footer
- Custom footer text
- Report generation timestamp

### JSON Report Structure

```json
{
  "version": "1.0.0",
  "url": "https://example.com",
  "analyzedAt": "2026-01-21T12:00:00.000Z",
  "summary": {
    "overallGrade": "B",
    "overallScore": 82,
    "categories": {
      "seo": {
        "grade": "C",
        "score": 76,
        "findingCount": 15
      }
      // ... other categories
    },
    "totalFindings": 49,
    "errors": 6,
    "warnings": 20,
    "infos": 23
  },
  "grades": {
    "overall": { "grade": "B", "score": 82 },
    "seo": { "grade": "C", "score": 76 }
    // ... other categories
  },
  "findings": [
    {
      "category": "seo",
      "severity": "warning",
      "message": "Page is missing a meta description",
      "details": "The meta description appears in search results..."
    }
    // ... more findings
  ],
  "recommendations": [
    {
      "category": "seo",
      "title": "Add meta description",
      "description": "Add a meta description tag...",
      "code": "<meta name=\"description\" content=\"...\">"
    }
    // ... more recommendations
  ]
}
```

---

## Analysis Categories Explained

### SEO (15% of overall score)

**What it checks:**
- Title tag presence and length (50-60 characters optimal)
- Meta description presence and length (150-160 characters optimal)
- Open Graph tags for social sharing
- Twitter Card tags
- Heading hierarchy (single H1, logical H2-H6 flow)
- Canonical URL declaration
- robots.txt file
- XML sitemap
- Image alt text coverage
- JSON-LD structured data

**Common findings:**
- Missing meta description
- Multiple H1 tags
- Missing Open Graph tags
- No structured data

### Performance (20% of overall score)

**What it checks:**
- Largest Contentful Paint (LCP) - should be < 2.5s
- Cumulative Layout Shift (CLS) - should be < 0.1
- Total Blocking Time (TBT) - should be < 200ms
- First Contentful Paint (FCP) - should be < 1.8s
- Image optimization opportunities
- Render-blocking resources

**Common findings:**
- Poor LCP due to large images
- High CLS from dynamic content
- Render-blocking CSS/JS

### Security (15% of overall score)

**What it checks:**
- HTTPS enforcement
- SSL certificate validity and expiration
- Security headers:
  - Strict-Transport-Security (HSTS)
  - X-Frame-Options
  - Content-Security-Policy (CSP)
  - Referrer-Policy
  - Permissions-Policy
- Mixed content (HTTP resources on HTTPS page)
- Cookie security flags (Secure, HttpOnly, SameSite)

**Common findings:**
- Missing security headers
- Cookies without Secure flag
- SSL certificate expiring soon

### Mobile Optimization (10% of overall score)

**What it checks:**
- Viewport meta tag configuration
- Tap target sizing (minimum 48x48 pixels)
- Font size legibility (minimum 12px)
- Content viewport fit

**Common findings:**
- Tap targets too small
- Text too small to read
- Content wider than viewport

### User Experience (10% of overall score)

**What it checks:**
- Navigation presence and structure
- Link visibility and accessibility
- Click depth (pages reachable within N clicks)
- Page hierarchy

**Common findings:**
- Links opening in new windows without indication
- Missing navigation landmarks

### Content Architecture (10% of overall score)

**What it checks:**
- Flesch-Kincaid readability grade level
- Sentence length averages
- Heading hierarchy
- Text-to-HTML ratio
- Word count
- **Content Clarity** (AI-powered when API key available):
  - Value proposition clarity
  - Business purpose communication
  - CTA quality and visibility
  - Image-to-text balance

**Common findings:**
- Content too difficult to read
- Multiple H1 tags
- Low text-to-HTML ratio
- Vague headline that doesn't explain what business does
- Homepage content is ambiguous about products/services
- Generic CTAs like "Learn More" or "Click Here"
- Image-heavy pages with minimal descriptive text

**Content Clarity Analysis:**

The tool analyzes whether visitors can quickly understand what a business does:

| Issue | Example | Problem |
|-------|---------|---------|
| Vague headline | "Life's too short for ordinary design" | Doesn't explain what's being sold |
| No value proposition | Welcome page with only images | Visitors don't know what business offers |
| Generic CTAs | "Explore", "Learn More", "Click Here" | Doesn't tell user what action they're taking |
| Image-heavy | Large hero images, minimal text | Search engines and users need text to understand |

When the API key is configured, the tool uses AI to intelligently analyze content clarity. Without an API key, it uses pattern-based detection that still catches common issues.

### Best Practices (10% of overall score)

**What it checks:**
- HTML document structure
- Accessibility basics (ARIA labels, contrast)
- Keyboard navigation support
- Broken links
- Redirect chains

**Common findings:**
- Links without discernible text
- Missing ARIA labels
- Redirect chains

### Responsiveness (5% of overall score)

**What it checks:**
- Layout at mobile breakpoint (375px)
- Layout at tablet breakpoint (768px)
- Layout at desktop breakpoint (1024px)
- Horizontal overflow

**Common findings:**
- Horizontal scrolling on mobile
- Content overflow at breakpoints

### Crawlability (5% of overall score)

**What it checks:**
- Internal linking structure
- Orphan pages (not linked internally)
- Crawl traps (infinite pagination, calendar loops)
- Sitemap coverage

**Common findings:**
- Pages not in sitemap
- High orphan page percentage
- Weak internal linking

---

## Interpreting Grades

### Grade Thresholds

| Grade | Score | Interpretation |
|-------|-------|----------------|
| **A** | 90-100% | Excellent. Minor or no issues found. |
| **B** | 80-89% | Good. Some improvements possible. |
| **C** | 70-79% | Needs improvement. Several issues to address. |
| **D** | 60-69% | Poor. Significant issues requiring attention. |
| **F** | 0-59% | Failing. Critical issues present. |

### Severity Impact

Each finding deducts points from the category score:

| Severity | Icon | Deduction | Urgency |
|----------|------|-----------|---------|
| Error | [x] | -10 points | Fix immediately |
| Warning | [!] | -3 points | Fix soon |
| Info | [i] | -1 point | Consider fixing |

### Example Calculation

If a category has:
- 2 errors (-20 points)
- 3 warnings (-9 points)
- 5 info items (-5 points)

Category score = 100 - 20 - 9 - 5 = **66% (Grade D)**

### Overall Score

The overall score is calculated as a weighted average:

```
Overall = (SEO × 0.15) + (Performance × 0.20) + (Security × 0.15) +
          (Mobile × 0.10) + (UX × 0.10) + (Content × 0.10) +
          (BestPractices × 0.10) + (Responsiveness × 0.05) +
          (Crawlability × 0.05)
```

---

## Common Issues and Solutions

### "Browser launch failed"

**Cause:** Puppeteer couldn't start Chromium.

**Solutions:**
1. Ensure Chromium was downloaded during `npm install`
2. On Linux, install required dependencies:
   ```bash
   sudo apt-get install -y libgbm-dev libnss3 libatk1.0-0 libatk-bridge2.0-0
   ```
3. Try reinstalling Puppeteer:
   ```bash
   npm uninstall puppeteer
   npm install puppeteer
   ```

### "Timeout waiting for page load"

**Cause:** The website took too long to load.

**Solutions:**
1. Check your internet connection
2. Verify the URL is accessible
3. The site may have slow server response times

### "Invalid URL"

**Cause:** URL format is incorrect.

**Solutions:**
- Include the protocol: `https://example.com` (not `example.com`)
- Check for typos
- Ensure the URL is publicly accessible

### "ANTHROPIC_API_KEY not set - using fallback content"

**Cause:** No API key configured for AI insights.

**Solutions:**
1. This is not an error - fallback content works well
2. To enable AI: create `.env` file with `ANTHROPIC_API_KEY=your-key`
3. Get a key at https://console.anthropic.com/

### "Permission denied" for output directory

**Cause:** No write permission for the output path.

**Solutions:**
1. Choose a different output directory
2. Check directory permissions
3. Run with appropriate permissions

### Empty or minimal report

**Cause:** Page may require JavaScript or authentication.

**Solutions:**
1. Ensure the page is publicly accessible
2. Check if the site requires login
3. Some single-page apps may need more time to render

---

## CI/CD Integration

### Basic Pipeline Example

```yaml
# .github/workflows/audit.yml
name: Website Audit

on:
  schedule:
    - cron: '0 0 * * *'  # Daily at midnight
  workflow_dispatch:

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Run audit
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: node dist/cli/index.js https://your-site.com --format json --output ./reports

      - name: Check quality gate
        run: |
          SCORE=$(cat ./reports/report-*.json | jq '.summary.overallScore')
          echo "Overall score: $SCORE"
          if [ "$SCORE" -lt 70 ]; then
            echo "::error::Quality gate failed - score below 70"
            exit 1
          fi

      - name: Upload report
        uses: actions/upload-artifact@v4
        with:
          name: audit-report
          path: reports/
```

### Quality Gate Script

Create `scripts/check-quality.js`:

```javascript
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const reportsDir = './reports';
const threshold = 70;

// Find the most recent JSON report
const files = readdirSync(reportsDir).filter(f => f.endsWith('.json'));
if (files.length === 0) {
  console.error('No JSON report found');
  process.exit(1);
}

const latestReport = files.sort().pop();
const report = JSON.parse(readFileSync(join(reportsDir, latestReport), 'utf-8'));

console.log(`URL: ${report.url}`);
console.log(`Overall Grade: ${report.summary.overallGrade} (${report.summary.overallScore}%)`);
console.log(`Findings: ${report.summary.errors} errors, ${report.summary.warnings} warnings`);

if (report.summary.overallScore < threshold) {
  console.error(`\nQuality gate FAILED: Score ${report.summary.overallScore} is below threshold ${threshold}`);
  process.exit(1);
}

console.log('\nQuality gate PASSED');
```

---

## Best Practices

### Regular Audits

- Run audits weekly or after major deployments
- Track scores over time to identify trends
- Set up alerts for score drops

### Prioritizing Fixes

1. **Fix errors first** - They have the biggest impact on scores
2. **Address security issues** - Even at warning level, security matters
3. **Fix performance issues** - Directly affects user experience
4. **Clean up warnings** - Improve overall quality
5. **Consider info items** - Low priority but good for polish

### Multiple Environments

Audit different environments:

```bash
# Production
node dist/cli/index.js https://www.example.com --output ./reports/prod

# Staging
node dist/cli/index.js https://staging.example.com --output ./reports/staging
```

### Version Control Reports

Keep reports in version control for historical tracking:

```bash
# Use consistent naming
DATE=$(date +%Y-%m-%d)
node dist/cli/index.js https://example.com --output ./audits/$DATE
git add ./audits/$DATE
git commit -m "Audit report for $DATE"
```

### Client Delivery

When delivering reports to clients:

1. Configure branding with your company details
2. Set up API key for personalized AI insights
3. Review the report before sending
4. The AI-generated content adds consultant value
5. Offer to explain findings in a follow-up call

---

## Support

For issues or feature requests, please open an issue on the GitHub repository.
