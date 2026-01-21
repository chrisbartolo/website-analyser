# Architecture Research

**Domain:** Website Analysis CLI Tool
**Researched:** 2026-01-21
**Confidence:** HIGH (based on Google Lighthouse architecture patterns, industry-standard crawler designs, and established CLI tool patterns)

## Executive Summary

Website analysis CLI tools follow a well-established three-phase pipeline architecture: **Gather -> Audit -> Report**. This pattern is exemplified by Google Lighthouse, the industry standard for web page analysis. The architecture separates concerns cleanly: a driver controls browser automation, gatherers collect raw data, auditors evaluate that data against rules, and a reporter transforms results into human-readable output.

For a CLI tool analyzing 9 categories (UX, SEO, Performance, Crawlability, Mobile, Content Architecture, Best Practices, Security, Responsiveness), this architecture maps naturally: each category becomes an audit module that consumes artifacts from shared gatherers.

---

## Component Overview

### Core Components

| Component | Responsibility | Input | Output |
|-----------|---------------|-------|--------|
| **CLI Entry** | Parse arguments, orchestrate pipeline | User command + flags | Exit code |
| **Config Manager** | Load/merge configuration | CLI args, config files | Merged config object |
| **URL Handler** | Normalize, validate URLs | Raw URL string | Normalized URL + metadata |
| **Browser Driver** | Control headless browser | Page URL, commands | Browser instance, protocol access |
| **Gatherer Engine** | Coordinate data collection | Driver, config | Artifacts object |
| **Auditor Engine** | Run audits against artifacts | Artifacts, rules | Audit results |
| **Scorer** | Calculate grades from audit results | Audit results, weights | Category scores (A-F) |
| **Report Generator** | Transform scores to output | Scores, recommendations | HTML/JSON report |

### Component Details

#### 1. CLI Entry (`cli.ts`)
The main entry point handling:
- Argument parsing (URL, scan depth, output format)
- Help generation
- Error handling and exit codes
- Pipeline orchestration

**Technology:** Commander.js or yargs for argument parsing (both are industry standard for Node.js CLI tools).

#### 2. Config Manager (`config/`)
Manages configuration from multiple sources:
- Default settings
- Config file (`.websiteanalyser.json` or similar)
- CLI arguments (highest priority)
- Environment variables (for API keys)

**Pattern:** Layered configuration with override precedence.

#### 3. URL Handler (`utils/url.ts`)
Validates and normalizes input URLs:
- Protocol normalization (add https:// if missing)
- URL validation
- robots.txt fetching (for crawlability checks)
- Sitemap discovery

#### 4. Browser Driver (`driver/`)
Interfaces with headless browser via Chrome DevTools Protocol (CDP):
- Page navigation
- Script injection for data collection
- Network request interception
- Performance trace collection
- Screenshot capture

**Technology:** Puppeteer (recommended) - mature, well-documented, directly controls Chrome/Chromium.

**Key outputs from driver:**
- `trace.json` - Performance timing data
- `devtoolslog.json` - Network requests, console messages
- DOM access for content analysis

#### 5. Gatherer Engine (`gatherers/`)
Coordinates multiple gatherers that collect raw data. Gatherers are passive collectors with minimal processing.

**Gatherer types:**
| Gatherer | What It Collects | Used By Audits |
|----------|------------------|----------------|
| `meta-gatherer` | Meta tags, title, descriptions | SEO, Content Architecture |
| `performance-gatherer` | Core Web Vitals, timing metrics | Performance |
| `accessibility-gatherer` | ARIA labels, contrast, semantics | UX, Best Practices |
| `mobile-gatherer` | Viewport config, touch targets | Mobile, Responsiveness |
| `security-gatherer` | HTTPS, headers, CSP | Security |
| `link-gatherer` | Internal/external links, broken links | Crawlability, SEO |
| `resource-gatherer` | Images, scripts, stylesheets | Performance, Best Practices |
| `content-gatherer` | Headings, structure, word count | Content Architecture |
| `responsive-gatherer` | CSS media queries, viewport behavior | Responsiveness |

**Pattern:** Each gatherer implements a common interface:
```typescript
interface Gatherer {
  name: string;
  gather(driver: Driver, config: Config): Promise<Artifact>;
}
```

#### 6. Auditor Engine (`auditors/`)
Runs audit rules against collected artifacts. Audits are pure functions: artifacts in, results out.

**Audit categories (9 total):**
1. **UX Auditor** - User experience checks (layout shift, interactivity)
2. **SEO Auditor** - Meta tags, structured data, crawl signals
3. **Performance Auditor** - Core Web Vitals, resource optimization
4. **Crawlability Auditor** - robots.txt, sitemaps, internal linking
5. **Mobile Auditor** - Viewport, touch targets, mobile-friendliness
6. **Content Architecture Auditor** - Heading hierarchy, content structure
7. **Best Practices Auditor** - HTTPS, modern APIs, deprecated features
8. **Security Auditor** - Headers, mixed content, vulnerabilities
9. **Responsiveness Auditor** - Breakpoints, fluid layouts, media queries

**Pattern:** Each audit implements:
```typescript
interface Audit {
  id: string;
  title: string;
  description: string;
  category: Category;
  audit(artifacts: Artifacts): AuditResult;
}

interface AuditResult {
  score: number;        // 0-100
  displayValue?: string;
  details?: object;
  recommendation?: string;
}
```

#### 7. Scorer (`scoring/`)
Transforms raw audit scores into letter grades:
- Aggregates audit scores within each category
- Applies weighting (configurable)
- Maps numeric scores to A-F grades
- Calculates overall score

**Grading scale (recommended):**
| Score Range | Grade |
|-------------|-------|
| 90-100 | A |
| 80-89 | B |
| 70-79 | C |
| 60-69 | D |
| 0-59 | F |

#### 8. Report Generator (`report/`)
Transforms scored results into output formats:
- HTML report (primary, branded)
- JSON (machine-readable, for CI/CD)
- Console output (quick feedback)

**Pattern:** Template-based generation using a templating engine (Handlebars, EJS, or custom).

---

## Data Flow

```
User Input
    |
    v
+-------------------+
|   CLI Entry       |  Parse: --url, --depth, --output
+-------------------+
    |
    v
+-------------------+
|  Config Manager   |  Merge: defaults + config file + CLI args
+-------------------+
    |
    v
+-------------------+
|   URL Handler     |  Validate & normalize URL
+-------------------+
    |
    v
+-------------------+
|  Browser Driver   |  Launch headless Chrome
+-------------------+      |
    |                      |
    v                      v
+-------------------+  +-------------------+
|  Gatherer Engine  |  | Chrome DevTools   |
|  (runs gatherers) |<-|    Protocol       |
+-------------------+  +-------------------+
    |
    | Artifacts Object
    | {
    |   meta: {...},
    |   performance: {...},
    |   links: [...],
    |   ...
    | }
    v
+-------------------+
|  Auditor Engine   |  Run 9 category auditors
+-------------------+
    |
    | Audit Results
    | [{category, audits: [{id, score, recommendation}]}]
    v
+-------------------+
|     Scorer        |  Calculate grades A-F
+-------------------+
    |
    | Scored Results
    | {categories: [{name, grade, score}], overall: 'B'}
    v
+-------------------+
|  Report Generator |  Generate HTML report
+-------------------+
    |
    v
  Output
  (HTML file, JSON, console)
```

### Data Flow - Detailed

1. **Input Phase**
   - User provides URL and options via CLI
   - Config manager loads and merges configuration
   - URL is validated and normalized

2. **Gathering Phase**
   - Browser driver launches headless Chrome
   - Each gatherer runs sequentially or in parallel
   - Raw artifacts are collected into a single object
   - Driver collects trace and devtools logs

3. **Auditing Phase**
   - Auditor engine receives artifacts
   - Each category auditor runs its audit rules
   - Audits produce scores (0-100) and recommendations
   - Results collected by category

4. **Scoring Phase**
   - Scorer receives audit results
   - Applies category weights
   - Calculates letter grades
   - Produces final score object

5. **Reporting Phase**
   - Report generator receives scored results
   - Applies HTML template with branding
   - Writes output file(s)
   - Returns path to generated report

---

## Component Dependencies

### Dependency Graph

```
cli.ts
  |
  +-> config/
  |     |
  |     +-> (reads config files, env vars)
  |
  +-> url-handler
  |
  +-> driver/
  |     |
  |     +-> puppeteer (external)
  |
  +-> gatherers/
  |     |
  |     +-> driver (passed in)
  |     +-> each gatherer independent
  |
  +-> auditors/
  |     |
  |     +-> gatherer artifacts (input)
  |     +-> each auditor independent
  |
  +-> scoring/
  |     |
  |     +-> audit results (input)
  |
  +-> report/
        |
        +-> scoring results (input)
        +-> template files
```

### Dependency Rules

1. **Gatherers are independent** - No gatherer depends on another gatherer. All can run in parallel.

2. **Auditors depend only on artifacts** - Auditors receive artifacts, not other auditors. Categories can run in parallel.

3. **Scoring depends on all audits** - Must wait for all auditors to complete.

4. **Report depends on scoring** - Must wait for scoring to complete.

5. **Driver is shared** - Single browser instance shared across all gatherers.

### External Dependencies

| Component | External Dependency | Purpose |
|-----------|---------------------|---------|
| Driver | Puppeteer | Browser automation |
| CLI | Commander.js/yargs | Argument parsing |
| Report | Handlebars/EJS | HTML templating |
| Config | dotenv | Environment variables |

### Optional API Dependencies

For enriched analysis (not core functionality):
| API | Purpose | Graceful Degradation |
|-----|---------|----------------------|
| PageSpeed Insights | Additional performance data | Skip if unavailable |
| Google Safe Browsing | Security threat detection | Skip if unavailable |
| Mobile-Friendly Test | Google's mobile assessment | Skip if unavailable |

---

## Suggested Build Order

Based on component dependencies, build in this order:

### Phase 1: Foundation (Build First)
**Why:** Everything else depends on these.

1. **Config Manager** - Define config schema, loading logic
2. **URL Handler** - URL validation and normalization
3. **CLI Entry** - Basic argument parsing, pipeline skeleton
4. **Types/Interfaces** - Define Gatherer, Audit, Result interfaces

**Deliverable:** CLI that accepts URL, loads config, prints "Would analyze: [url]"

### Phase 2: Data Collection
**Why:** Auditors need data to audit.

5. **Browser Driver** - Puppeteer integration, page loading
6. **Gatherer Engine** - Gatherer orchestration
7. **Core Gatherers** - Start with 2-3 essential gatherers:
   - `meta-gatherer` (simplest, good for testing)
   - `performance-gatherer` (uses trace)
   - `link-gatherer` (uses DOM)

**Deliverable:** CLI that loads page, outputs raw artifacts JSON

### Phase 3: Analysis Engine
**Why:** Now we have data to analyze.

8. **Auditor Engine** - Audit orchestration
9. **Core Auditors** - Start with 2-3 categories:
   - SEO Auditor (uses meta-gatherer)
   - Performance Auditor (uses performance-gatherer)
   - Crawlability Auditor (uses link-gatherer)
10. **Scorer** - Grade calculation logic

**Deliverable:** CLI that outputs scores and grades to console

### Phase 4: Output
**Why:** Need complete data before formatting.

11. **Report Generator** - HTML template system
12. **HTML Template** - Branded report design
13. **JSON Output** - Machine-readable format

**Deliverable:** CLI that generates HTML report file

### Phase 5: Complete Coverage
**Why:** Expand to all 9 categories.

14. **Remaining Gatherers** - All 9 gatherers complete
15. **Remaining Auditors** - All 9 category auditors
16. **Audit Rules** - Comprehensive rule sets per category

**Deliverable:** Full 9-category analysis

### Phase 6: Enhancement
**Why:** Polish and optional features.

17. **Scan Depth Options** - Quick vs deep analysis
18. **API Integration** - Optional PageSpeed, Safe Browsing
19. **Caching** - Avoid redundant browser launches
20. **Error Handling** - Graceful degradation, clear errors

**Deliverable:** Production-ready CLI tool

---

## Integration Points

### Where External APIs Plug In

```
+-------------------+
|  Auditor Engine   |
+-------------------+
         |
         +---> Local Auditors (core)
         |     - Always run
         |     - No external dependencies
         |
         +---> API-Enhanced Auditors (optional)
               - Check if API key configured
               - Call external API
               - Merge results with local analysis
               - Graceful skip if unavailable
```

### API Integration Pattern

```typescript
interface EnhancedAuditor extends Auditor {
  // Local analysis (always works)
  audit(artifacts: Artifacts): AuditResult;

  // API enhancement (optional)
  enhance?(result: AuditResult, apiClient: ApiClient): Promise<AuditResult>;
}
```

### Configuration for APIs

```json
{
  "apis": {
    "pageSpeedInsights": {
      "enabled": true,
      "apiKey": "env:PAGESPEED_API_KEY"
    },
    "safeBrowsing": {
      "enabled": false
    }
  }
}
```

### Graceful Degradation Strategy

1. **API unavailable:** Use local-only analysis
2. **API rate limited:** Cache results, retry with backoff
3. **API error:** Log warning, continue with local results
4. **No API key:** Skip API calls entirely

---

## Patterns to Follow

### Pattern 1: Gatherer-Audit Separation

**What:** Gatherers collect raw data; audits evaluate it.
**Why:** Enables parallel gathering, shared data, testable audits.
**Example:**
```typescript
// Gatherer - collects data
class MetaGatherer implements Gatherer {
  async gather(driver: Driver): Promise<MetaArtifact> {
    return {
      title: await driver.evaluate(() => document.title),
      description: await driver.evaluate(() =>
        document.querySelector('meta[name="description"]')?.content
      ),
      // ... more meta data
    };
  }
}

// Audit - evaluates data
class TitleLengthAudit implements Audit {
  audit(artifacts: Artifacts): AuditResult {
    const title = artifacts.meta.title;
    const length = title?.length || 0;

    if (length === 0) return { score: 0, recommendation: 'Add a page title' };
    if (length < 30) return { score: 50, recommendation: 'Title is too short' };
    if (length > 60) return { score: 70, recommendation: 'Title may be truncated' };
    return { score: 100 };
  }
}
```

### Pattern 2: Plugin Architecture for Audits

**What:** Audits are self-registering modules.
**Why:** Easy to add/remove audits, clear organization.
**Example:**
```typescript
// audits/seo/index.ts
export const seoAudits = [
  new TitleLengthAudit(),
  new MetaDescriptionAudit(),
  new HeadingHierarchyAudit(),
  // Easy to add more
];

// auditors/seo-auditor.ts
class SEOAuditor implements CategoryAuditor {
  category = 'SEO';

  audit(artifacts: Artifacts): CategoryResult {
    return {
      category: this.category,
      audits: seoAudits.map(audit => ({
        id: audit.id,
        ...audit.audit(artifacts)
      }))
    };
  }
}
```

### Pattern 3: Configuration-Driven Scoring

**What:** Scores and weights defined in config, not code.
**Why:** Customizable without code changes.
**Example:**
```json
{
  "scoring": {
    "weights": {
      "performance": 25,
      "seo": 15,
      "security": 20,
      "ux": 15,
      "mobile": 10,
      "crawlability": 5,
      "contentArchitecture": 5,
      "bestPractices": 3,
      "responsiveness": 2
    },
    "gradeThresholds": {
      "A": 90,
      "B": 80,
      "C": 70,
      "D": 60
    }
  }
}
```

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Monolithic Analyzer

**What:** Single function that collects data, analyzes, and reports.
**Why Bad:** Untestable, unmaintainable, no parallel execution.
**Instead:** Separate gatherers, auditors, and reporters.

### Anti-Pattern 2: Auditors Calling Browser

**What:** Audit functions directly interact with browser.
**Why Bad:** Can't test audits without browser, can't reuse artifacts.
**Instead:** Audits receive artifacts, never touch driver.

### Anti-Pattern 3: Hardcoded Scoring

**What:** Grade thresholds embedded in code.
**Why Bad:** Requires code change to adjust scoring.
**Instead:** Config-driven scoring with sensible defaults.

### Anti-Pattern 4: Synchronous Everything

**What:** Running gatherers one at a time.
**Why Bad:** Slow analysis, wastes time.
**Instead:** Parallel gatherers where possible (respect rate limits).

### Anti-Pattern 5: Swallowing Errors

**What:** Catching errors silently, returning partial results.
**Why Bad:** User doesn't know analysis is incomplete.
**Instead:** Track which audits failed, report in output.

---

## Scalability Considerations

| Concern | Single URL | Multiple URLs | Enterprise |
|---------|------------|---------------|------------|
| Browser instances | 1 | Pool of browsers | Distributed workers |
| Memory | ~200MB | Need cleanup between URLs | Kubernetes pods |
| Concurrency | Sequential gatherers OK | Parallel per-URL | Queue-based |
| Caching | Minimal | Cache common resources | Redis/shared cache |
| Rate limiting | N/A | Respect per-domain limits | Queue with priorities |

For MVP (single URL analysis), the architecture handles this naturally. For future scaling:
- Browser pool management
- Work queue for multiple URLs
- Result caching
- Distributed execution

---

## Sources

### HIGH Confidence (Official Documentation)
- [Google Lighthouse Architecture](https://github.com/GoogleChrome/lighthouse/blob/main/docs/architecture.md) - Primary reference for gatherer/auditor pattern
- [Puppeteer Documentation](https://pptr.dev/) - Browser automation patterns
- [Commander.js](https://github.com/tj/commander.js) - CLI argument parsing

### MEDIUM Confidence (Verified with Multiple Sources)
- [Lighthouse Architecture Demystified](https://izifortune.com/lighthouse-architecture-demystified/) - Detailed breakdown of Lighthouse internals
- [Web Crawler System Design](https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler) - Crawler architecture patterns
- [Building CLI Tools with Node.js](https://byby.dev/node-command-line-libraries) - CLI library comparison

### Additional References
- [SiteOne Crawler](https://github.com/janreges/siteone-crawler) - Open source analyzer implementation
- [Screaming Frog](https://www.screamingfrog.co.uk/seo-spider/) - Commercial reference for feature scope
- [Data Pipeline Architecture](https://coalesce.io/data-insights/data-pipelines-101-architecture-and-implementation/) - Pipeline design patterns
