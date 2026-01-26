# Website Analyser

A comprehensive website audit tool that analyzes websites across 9 categories and generates professional, AI-powered HTML/JSON reports with A-F grading.

## Features

- **9 Analysis Categories**: SEO, Performance, Security, Mobile, UX, Content, Best Practices, Responsiveness, Crawlability
- **A-F Grading System**: Letter grades with weighted overall score
- **AI-Powered Insights**: Claude-powered executive summaries and strategic recommendations
- **Premium Reports**: Professional HTML reports with branding, consultant sections, and personalized content
- **JSON Export**: Machine-readable format for CI/CD integration
- **Actionable Recommendations**: Each finding includes specific guidance and business impact
- **Headless Browser**: Uses Puppeteer for accurate rendering of JavaScript-heavy sites
- **Lighthouse Integration**: Core Web Vitals, accessibility, and performance metrics

## Installation

```bash
# Clone the repository
git clone https://github.com/your-org/website-analyser.git
cd website-analyser

# Install dependencies
npm install

# Build the project
npm run build

# (Optional) Set up AI-powered insights
cp .env.example .env
# Edit .env and add your Anthropic API key
```

## Quick Start

```bash
# Basic usage - analyzes URL and saves HTML report to ./reports
node dist/cli/index.js https://example.com

# Specify output directory
node dist/cli/index.js https://example.com --output ./my-reports

# Generate both HTML and JSON reports
node dist/cli/index.js https://example.com --format both
```

## Usage

```
Usage: website-analyser [options] <url>

Analyze a website and generate a comprehensive audit report

Arguments:
  url                      URL to analyze (must include protocol)

Options:
  -d, --depth <number>     Crawl depth (default: "1")
  -o, --output <dir>       Output directory for reports (default: "./reports")
  -f, --format <type>      Output format: html, json, both (default: "html")
  -h, --help               Display help for command
```

### Examples

```bash
# Analyze a website with default settings
node dist/cli/index.js https://mywebsite.com

# Save reports to a custom directory
node dist/cli/index.js https://mywebsite.com --output ./audits

# Generate JSON report for CI/CD pipelines
node dist/cli/index.js https://mywebsite.com --format json

# Generate both HTML and JSON reports
node dist/cli/index.js https://mywebsite.com --format both
```

## Configuration

### AI-Powered Insights

Enable AI-powered executive summaries and strategic recommendations by setting up your Anthropic API key:

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your API key:
   ```
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

Get your API key at: https://console.anthropic.com/

When the API key is set, reports include:
- Personalized executive summary with consultant-style narrative
- Strategic recommendations with business impact analysis
- Category-specific insights tailored to the website
- Personalized closing note from the consultant
- **AI-powered content clarity analysis** that intelligently detects:
  - Vague headlines that don't explain what the business does
  - Unclear value propositions
  - Generic or missing CTAs
  - Image-heavy pages with insufficient descriptive text

Without an API key, reports use intelligent pattern-based fallback analysis.

### Branding

Create a `.website-analyser.json` file in your working directory to customize report branding:

```json
{
  "companyName": "Your Company Name",
  "consultantName": "Your Name",
  "consultantTitle": "Digital Strategy Consultant",
  "consultantEmail": "you@example.com",
  "logo": "https://example.com/logo.png",
  "primaryColor": "#1e3a5f",
  "secondaryColor": "#2d5a87",
  "accentColor": "#c9a227",
  "tagline": "Your Tagline Here",
  "footerText": "Thank you for trusting us with your digital presence."
}
```

| Property | Description | Default |
|----------|-------------|---------|
| `companyName` | Company name shown in header and cover page | "Website Analyser" |
| `consultantName` | Consultant name for personalized sections | None |
| `consultantTitle` | Consultant title/role | None |
| `consultantEmail` | Contact email | None |
| `logo` | URL to logo image | None |
| `primaryColor` | Primary brand color (hex) | `#1e3a5f` |
| `secondaryColor` | Secondary brand color (hex) | `#2d5a87` |
| `accentColor` | Accent color for highlights (hex) | `#c9a227` |
| `tagline` | Company tagline | None |
| `footerText` | Custom footer text | Default thank you message |

## Analysis Categories

### 1. SEO (15% weight)
- Meta tags (title, description, keywords, robots)
- Open Graph and Twitter Card tags
- Heading structure (H1-H6 hierarchy)
- Canonical URL
- robots.txt and sitemap.xml
- Image alt text coverage
- Structured data (JSON-LD)

### 2. Performance (20% weight)
- Core Web Vitals (LCP, CLS, TBT)
- First Contentful Paint (FCP)
- Speed Index
- Time to First Byte (TTFB)
- Image optimization
- Render-blocking resources

### 3. Security (15% weight)
- HTTPS enforcement
- SSL certificate validity
- Security headers (HSTS, CSP, X-Frame-Options, etc.)
- Mixed content detection
- Cookie security attributes (Secure, HttpOnly, SameSite)

### 4. Mobile Optimization (10% weight)
- Viewport meta tag configuration
- Tap target sizing
- Font size legibility
- Content width validation

### 5. User Experience (10% weight)
- Navigation structure
- Link visibility and accessibility
- Click depth analysis
- Page hierarchy

### 6. Content Architecture (10% weight)
- Text readability (Flesch-Kincaid grade level)
- Heading hierarchy validation
- Content density and text-to-HTML ratio
- Word count analysis
- **Content Clarity Analysis** (AI-powered when API key available):
  - Value proposition clarity (does headline explain what business does?)
  - CTA visibility and quality
  - Business purpose communication
  - Image-heavy page detection

### 7. Best Practices (10% weight)
- HTML structure validation
- Accessibility basics (ARIA, contrast)
- Keyboard navigation support
- Broken link detection
- Redirect chain analysis

### 8. Responsiveness (5% weight)
- Layout testing at breakpoints (375px, 768px, 1024px)
- Horizontal overflow detection
- Viewport adaptation

### 9. Crawlability (5% weight)
- Internal linking structure
- Orphan page detection
- Crawl trap identification

## Grading System

### Letter Grades

| Grade | Score Range | Meaning |
|-------|-------------|---------|
| A | 90-100% | Excellent |
| B | 80-89% | Good |
| C | 70-79% | Needs Improvement |
| D | 60-69% | Poor |
| F | 0-59% | Failing |

### Severity Levels

Each finding has a severity level that affects the category score:

| Severity | Deduction | Description |
|----------|-----------|-------------|
| Error | -10 points | Critical issues requiring immediate attention |
| Warning | -3 points | Important issues that should be addressed |
| Info | -1 point | Minor issues or recommendations |

## Report Features

### HTML Report

Professional, consultant-quality report suitable for client delivery:

- **Cover Page**: Full-page branded cover with overall grade
- **Sticky Navigation**: Quick access to any section
- **Executive Summary**: AI-powered personalized overview
- **Key Findings**: Top issues and strengths at a glance
- **Strategic Recommendations**: Business-focused insights with impact analysis
- **Detailed Analysis**: All 9 categories with findings and recommendations
- **Consultant Note**: Personalized closing message

### JSON Report

Machine-readable format for CI/CD integration with full analysis data.

## CI/CD Integration

Use the JSON output for automated quality gates:

```bash
# Generate JSON report
node dist/cli/index.js https://staging.example.com --format json --output ./reports

# Parse results (example with jq)
SCORE=$(cat ./reports/report-*.json | jq '.summary.overallScore')
if [ "$SCORE" -lt 70 ]; then
  echo "Quality gate failed: Score $SCORE is below threshold 70"
  exit 1
fi
```

## Requirements

- Node.js 18.x or higher
- npm 9.x or higher
- (Optional) Anthropic API key for AI-powered insights

## Dependencies

Key dependencies:
- **puppeteer** - Headless browser for page rendering
- **lighthouse** - Performance and accessibility auditing
- **cheerio** - HTML parsing and analysis
- **@anthropic-ai/sdk** - Claude API for AI insights
- **commander** - CLI argument parsing
- **chalk** - Terminal colors
- **ora** - Progress spinners
- **dotenv** - Environment variable management

## License

MIT

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting a pull request.
