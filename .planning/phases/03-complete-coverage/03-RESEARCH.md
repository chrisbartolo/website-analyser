# Phase 3: Complete Coverage - Research

**Researched:** 2026-01-21
**Domain:** Website quality analysis (UX, Mobile, Content, Best Practices, Crawlability, Responsiveness)
**Confidence:** HIGH

## Summary

Phase 3 adds six new analyzer categories to complete the 9-category analysis suite. Research reveals that **most requirements can be satisfied by leveraging existing infrastructure** (Puppeteer, Cheerio, Lighthouse). Lighthouse already runs accessibility and best practices audits whose raw data can be extracted. Mobile and responsiveness testing uses Puppeteer's viewport emulation. Content readability requires a new npm package (`text-readability-ts`). Crawlability analysis requires a multi-page crawl strategy not currently implemented.

Key finding: The existing Lighthouse integration already captures accessibility scores, color contrast audits, ARIA validation, and mobile viewport checks. Phase 3 should extract and interpret this existing data rather than reimplementing these checks.

**Primary recommendation:** Maximize reuse of Lighthouse rawAudits data for BEST-02, MOB-01, MOB-02, and CONT-01 (contrast). Implement custom Cheerio analyzers for remaining HTML-based checks. Add `text-readability-ts` for CONT-02. Use Puppeteer viewport emulation for RESP-01.

## Standard Stack

The established libraries/tools for this domain:

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| puppeteer | ^24.35.0 | Browser automation, viewport emulation | Industry standard, has KnownDevices for mobile/tablet |
| cheerio | ^1.1.2 | HTML parsing for structure analysis | Fast, jQuery-like API, already used in SEO analyzers |
| lighthouse | ^13.0.1 | Accessibility, mobile audits | Already integrated, has rawAudits we can extract |

### New Dependencies Required
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| text-readability-ts | latest | Flesch-Kincaid readability scoring | CONT-02: Reading level assessment |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| text-readability-ts | flesch + syllable | More modular but requires manual counting logic |
| Custom color contrast | wcag-color | Lighthouse already provides contrast audits |
| axe-core | - | More accessibility checks but Lighthouse covers basics |

**Installation:**
```bash
npm install text-readability-ts
```

## Architecture Patterns

### Recommended Project Structure
```
src/analyzers/
├── mobile/
│   ├── viewport-analyzer.ts      # MOB-01: viewport meta tag
│   ├── mobile-audit-analyzer.ts  # MOB-02: extract from Lighthouse
│   └── index.ts
├── ux/
│   ├── navigation-analyzer.ts    # UX-01: nav element detection
│   ├── link-visibility-analyzer.ts # UX-02: link styling
│   ├── click-depth-analyzer.ts   # UX-03: requires crawl
│   ├── hierarchy-analyzer.ts     # UX-04: page structure
│   └── index.ts
├── content/
│   ├── contrast-analyzer.ts      # CONT-01: extract from Lighthouse
│   ├── readability-analyzer.ts   # CONT-02: text-readability-ts
│   ├── heading-hierarchy-analyzer.ts # CONT-03: extend existing
│   ├── density-analyzer.ts       # CONT-04: text/code ratio
│   └── index.ts
├── best-practices/
│   ├── html-structure-analyzer.ts  # BEST-01: doctype, deprecated tags
│   ├── accessibility-analyzer.ts   # BEST-02: extract from Lighthouse
│   ├── keyboard-analyzer.ts        # BEST-03: tabindex, focus
│   ├── broken-links-analyzer.ts    # BEST-04: requires crawl
│   ├── redirect-analyzer.ts        # BEST-05: follow redirects
│   └── index.ts
├── responsiveness/
│   ├── breakpoint-analyzer.ts    # RESP-01: viewport emulation
│   └── index.ts
├── crawlability/
│   ├── internal-links-analyzer.ts  # CRAWL-01: link graph
│   ├── orphan-page-analyzer.ts     # CRAWL-02: requires sitemap
│   ├── crawl-trap-analyzer.ts      # CRAWL-03: pattern detection
│   └── index.ts
```

### Pattern 1: Lighthouse Data Extraction
**What:** Extract specific audit results from Lighthouse's rawAudits
**When to use:** MOB-01, MOB-02, BEST-02, CONT-01
**Example:**
```typescript
// Source: Existing lighthouse-runner.ts pattern
export function extractAccessibilityAudits(
  rawAudits: Record<string, unknown>
): AccessibilityResult {
  // Lighthouse audit IDs for accessibility
  const auditIds = {
    imageAlt: 'image-alt',
    colorContrast: 'color-contrast',
    ariaLabels: 'aria-input-field-name',
    buttonName: 'button-name',
    linkName: 'link-name',
    tabindex: 'tabindex',
    viewport: 'meta-viewport',
  };

  const findings: Finding[] = [];

  for (const [key, auditId] of Object.entries(auditIds)) {
    const audit = rawAudits[auditId] as LighthouseAudit | undefined;
    if (audit && audit.score !== null && audit.score < 1) {
      findings.push({
        severity: audit.score === 0 ? 'error' : 'warning',
        code: `A11Y_${key.toUpperCase()}`,
        message: audit.title || `Accessibility issue: ${key}`,
        details: audit.description,
      });
    }
  }

  return { findings, recommendations: [] };
}
```

### Pattern 2: Puppeteer Viewport Emulation for Breakpoints
**What:** Test page rendering at multiple viewport sizes
**When to use:** RESP-01
**Example:**
```typescript
// Source: https://pptr.dev/api/puppeteer.page.emulate
import { KnownDevices } from 'puppeteer';
import type { Page } from 'puppeteer';

const BREAKPOINTS = {
  mobile: { width: 375, height: 667, isMobile: true, hasTouch: true },
  tablet: { width: 768, height: 1024, isMobile: true, hasTouch: true },
  desktop: { width: 1024, height: 768, isMobile: false, hasTouch: false },
};

export async function testBreakpoints(
  page: Page,
  url: string
): Promise<BreakpointResult[]> {
  const results: BreakpointResult[] = [];

  for (const [name, viewport] of Object.entries(BREAKPOINTS)) {
    await page.setViewport(viewport);
    await page.goto(url, { waitUntil: 'networkidle2' });

    // Check for horizontal overflow
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });

    results.push({
      breakpoint: name,
      viewport,
      hasHorizontalOverflow: hasOverflow,
    });
  }

  return results;
}
```

### Pattern 3: Cheerio-based HTML Structure Analysis
**What:** Parse HTML for semantic structure without browser execution
**When to use:** UX-01, UX-04, BEST-01, CONT-03, CONT-04, CRAWL-01
**Example:**
```typescript
// Source: Existing heading-analyzer.ts pattern
import type { CheerioAPI } from '../../utils/cheerio-loader.js';

export function analyzeNavigation($: CheerioAPI): NavigationResult {
  const findings: Finding[] = [];

  // Check for semantic nav element
  const navElements = $('nav');
  if (navElements.length === 0) {
    findings.push({
      severity: 'warning',
      code: 'UX_NO_NAV_ELEMENT',
      message: 'No semantic <nav> element found',
      details: 'Use <nav> element for main navigation for accessibility',
    });
  }

  // Check for aria-label on multiple navs
  navElements.each((_, nav) => {
    if (navElements.length > 1 && !$(nav).attr('aria-label')) {
      findings.push({
        severity: 'info',
        code: 'UX_NAV_NO_LABEL',
        message: 'Navigation element missing aria-label',
        details: 'Multiple nav elements should have unique aria-labels',
      });
    }
  });

  return { navCount: navElements.length, findings, recommendations: [] };
}
```

### Pattern 4: Internal Link Graph Building
**What:** Extract and analyze internal link structure
**When to use:** CRAWL-01, CRAWL-02, UX-03
**Example:**
```typescript
// Build link graph from HTML
export function buildInternalLinkGraph(
  $: CheerioAPI,
  baseUrl: string
): LinkGraph {
  const origin = new URL(baseUrl).origin;
  const links: InternalLink[] = [];

  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href) return;

    try {
      const resolved = new URL(href, baseUrl);
      if (resolved.origin === origin) {
        links.push({
          from: baseUrl,
          to: resolved.href,
          anchor: $(el).text().trim(),
          inNav: $(el).closest('nav').length > 0,
        });
      }
    } catch {
      // Invalid URL, skip
    }
  });

  return { links, uniqueDestinations: [...new Set(links.map(l => l.to))] };
}
```

### Anti-Patterns to Avoid
- **Reimplementing Lighthouse checks:** Don't build custom color contrast or ARIA validators when Lighthouse already provides this data in rawAudits
- **Full site crawl for single-page analysis:** UX-03, BEST-04, CRAWL-02 need multi-page crawling; consider marking as "limited" for single-page mode
- **Blocking viewport tests:** Run breakpoint tests in parallel where possible to reduce total analysis time

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Color contrast calculation | Custom WCAG formula | Lighthouse `color-contrast` audit | Already running, handles edge cases |
| Syllable counting | Regex-based counter | `text-readability-ts` built-in | English has many exceptions |
| Reading ease formula | Flesch formula from scratch | `text-readability-ts.fleschReadingEase()` | Handles sentence/word detection |
| ARIA validation | Custom ARIA role checker | Lighthouse ARIA audits | Comprehensive, maintained |
| Mobile-friendly test | Custom viewport check | Lighthouse `meta-viewport` audit | Already in rawAudits |
| Accessibility basics | Custom a11y checker | Lighthouse accessibility category | 40+ audits included |

**Key insight:** Lighthouse 13.0.1 already runs comprehensive accessibility and best practices audits. The rawAudits object contains detailed results that can be extracted and reformatted rather than reimplemented.

## Common Pitfalls

### Pitfall 1: Ignoring Lighthouse rawAudits
**What goes wrong:** Implementing custom checks that Lighthouse already performs
**Why it happens:** Not realizing rawAudits contains all audit details
**How to avoid:** Always check Lighthouse audit IDs first; extract data from existing audits
**Warning signs:** Writing color contrast calculations or ARIA validators from scratch

### Pitfall 2: Single-Page Analysis for Multi-Page Metrics
**What goes wrong:** UX-03 (click depth), BEST-04 (broken links), CRAWL-02 (orphan pages) require crawling multiple pages
**Why it happens:** Current infrastructure analyzes one page at a time
**How to avoid:** Either implement a crawl mode or clearly document limitations for single-page analysis
**Warning signs:** Trying to detect orphan pages from a single HTML document

### Pitfall 3: Viewport Testing Without Page Reload
**What goes wrong:** CSS media queries may not re-evaluate on viewport resize
**Why it happens:** Some sites use JavaScript for responsive behavior
**How to avoid:** Navigate to page fresh at each viewport size, or reload after setViewport
**Warning signs:** Breakpoint tests showing same layout at all sizes

### Pitfall 4: Readability Analysis on Non-Content Text
**What goes wrong:** Including navigation, footer, boilerplate in readability scores
**Why it happens:** Analyzing full page HTML instead of main content
**How to avoid:** Extract only `<main>`, `<article>`, or primary content area before analysis
**Warning signs:** Very low readability scores due to short navigation phrases

### Pitfall 5: Deprecated Tag Detection False Positives
**What goes wrong:** Flagging valid HTML5 elements as deprecated
**Why it happens:** Using outdated deprecated tag lists
**How to avoid:** Use current HTML5 spec; tags like `<center>`, `<font>`, `<marquee>` are obsolete, but `<b>`, `<i>`, `<small>` are valid
**Warning signs:** Flagging semantic HTML5 elements

### Pitfall 6: Crawl Trap Detection Without Limits
**What goes wrong:** Analyzer gets stuck in infinite URL patterns
**Why it happens:** Calendar URLs, pagination, or session IDs create infinite variations
**How to avoid:** Set URL deduplication by path (ignore query params), limit crawl depth/count
**Warning signs:** Analysis never completes, memory grows unbounded

## Code Examples

Verified patterns from official sources:

### Readability Scoring with text-readability-ts
```typescript
// Source: https://github.com/boss4848/text-readability-ts
import readability from 'text-readability-ts';

export function analyzeReadability(text: string): ReadabilityResult {
  const findings: Finding[] = [];

  // Get Flesch Reading Ease (0-100, higher = easier)
  const ease = readability.fleschReadingEase(text);
  // Get Flesch-Kincaid Grade Level (US grade 1-12+)
  const grade = readability.fleschKincaidGrade(text);
  // Get consensus grade level
  const standard = readability.textStandard(text);

  if (grade > 12) {
    findings.push({
      severity: 'warning',
      code: 'CONT_READING_LEVEL_HIGH',
      message: `Content requires college-level reading (grade ${grade.toFixed(1)})`,
      details: 'Consider simplifying for broader accessibility',
    });
  } else if (grade > 9) {
    findings.push({
      severity: 'info',
      code: 'CONT_READING_LEVEL_MODERATE',
      message: `Content at high school reading level (grade ${grade.toFixed(1)})`,
    });
  }

  return { fleschEase: ease, gradeLevel: grade, standard, findings };
}
```

### Viewport Meta Tag Extraction
```typescript
// Check viewport configuration from HTML
export function analyzeViewport($: CheerioAPI): ViewportResult {
  const viewport = $('meta[name="viewport"]');
  const findings: Finding[] = [];

  if (viewport.length === 0) {
    findings.push({
      severity: 'error',
      code: 'MOB_NO_VIEWPORT',
      message: 'Missing viewport meta tag',
      details: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">',
    });
    return { exists: false, content: null, findings };
  }

  const content = viewport.attr('content') || '';

  if (!content.includes('width=device-width')) {
    findings.push({
      severity: 'warning',
      code: 'MOB_VIEWPORT_NO_DEVICE_WIDTH',
      message: 'Viewport missing width=device-width',
      details: 'Fixed viewport widths cause mobile rendering issues',
    });
  }

  if (content.includes('user-scalable=no') || content.includes('maximum-scale=1')) {
    findings.push({
      severity: 'warning',
      code: 'MOB_VIEWPORT_ZOOM_DISABLED',
      message: 'Viewport disables user zoom',
      details: 'Disabling zoom is an accessibility issue',
    });
  }

  return { exists: true, content, findings };
}
```

### Deprecated HTML Tag Detection
```typescript
// Source: HTML5 spec - obsolete elements
const OBSOLETE_TAGS = [
  'acronym', 'applet', 'basefont', 'bgsound', 'big', 'blink',
  'center', 'dir', 'font', 'frame', 'frameset', 'isindex',
  'keygen', 'listing', 'marquee', 'menuitem', 'multicol',
  'nextid', 'nobr', 'noembed', 'noframes', 'plaintext',
  'rb', 'rtc', 'spacer', 'strike', 'tt', 'xmp',
];

export function analyzeHtmlStructure($: CheerioAPI): HtmlStructureResult {
  const findings: Finding[] = [];

  // Check doctype
  const html = $.html();
  const hasDoctype = html.toLowerCase().includes('<!doctype html');

  if (!hasDoctype) {
    findings.push({
      severity: 'error',
      code: 'BEST_NO_DOCTYPE',
      message: 'Missing HTML5 doctype declaration',
      details: 'Document should start with <!DOCTYPE html>',
    });
  }

  // Check for obsolete tags
  const found: string[] = [];
  for (const tag of OBSOLETE_TAGS) {
    if ($(tag).length > 0) {
      found.push(tag);
    }
  }

  if (found.length > 0) {
    findings.push({
      severity: 'warning',
      code: 'BEST_OBSOLETE_TAGS',
      message: `Found obsolete HTML tags: ${found.join(', ')}`,
      details: 'Replace with modern HTML5 equivalents or CSS',
    });
  }

  return { hasDoctype, obsoleteTags: found, findings };
}
```

### Lighthouse Accessibility Audit Extraction
```typescript
// Key Lighthouse audit IDs for accessibility
const ACCESSIBILITY_AUDITS = {
  // Images
  'image-alt': { code: 'BEST_MISSING_ALT', message: 'Images missing alt text' },
  'input-image-alt': { code: 'BEST_INPUT_IMAGE_ALT', message: 'Input images missing alt' },

  // ARIA
  'aria-allowed-attr': { code: 'BEST_ARIA_INVALID', message: 'Invalid ARIA attributes' },
  'aria-required-attr': { code: 'BEST_ARIA_MISSING', message: 'Missing required ARIA attributes' },
  'aria-valid-attr-value': { code: 'BEST_ARIA_VALUE', message: 'Invalid ARIA values' },
  'button-name': { code: 'BEST_BUTTON_NO_NAME', message: 'Buttons lack accessible names' },
  'link-name': { code: 'BEST_LINK_NO_NAME', message: 'Links lack discernible text' },

  // Color contrast
  'color-contrast': { code: 'CONT_LOW_CONTRAST', message: 'Insufficient color contrast' },

  // Keyboard
  'tabindex': { code: 'BEST_TABINDEX_POSITIVE', message: 'Positive tabindex values found' },

  // Mobile
  'meta-viewport': { code: 'MOB_VIEWPORT_ISSUE', message: 'Viewport meta tag issues' },
};

export function extractLighthouseAccessibility(
  rawAudits: Record<string, unknown>
): Finding[] {
  const findings: Finding[] = [];

  for (const [auditId, meta] of Object.entries(ACCESSIBILITY_AUDITS)) {
    const audit = rawAudits[auditId] as { score: number | null; details?: unknown } | undefined;
    if (audit && audit.score !== null && audit.score < 1) {
      findings.push({
        severity: audit.score === 0 ? 'error' : 'warning',
        code: meta.code,
        message: meta.message,
        details: `Lighthouse score: ${Math.round(audit.score * 100)}%`,
      });
    }
  }

  return findings;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual WCAG testing | Lighthouse automated a11y | 2018+ | 57% of WCAG issues auto-detected |
| Fixed mobile viewport | device-width responsive | HTML5 | Required for mobile ranking |
| Dale-Chall word lists | Multiple formula consensus | 2020+ | text-readability-ts uses 7+ formulas |
| Manual redirect following | Lighthouse network analysis | 2020+ | Redirect chains in rawAudits |

**Deprecated/outdated:**
- Google Mobile-Friendly Test API: Deprecated 2023, use Lighthouse instead
- Pa11y with phantomjs: Use Puppeteer-based tools
- Legacy readability formulas alone: Use consensus (textStandard) for accuracy

## Open Questions

Things that couldn't be fully resolved:

1. **Multi-page crawl architecture**
   - What we know: UX-03, BEST-04, CRAWL-02, CRAWL-03 require visiting multiple pages
   - What's unclear: Should this be a separate "crawl mode" or integrated into main analysis?
   - Recommendation: Implement limited single-page versions first; add crawl mode as enhancement

2. **Keyboard navigation testing depth**
   - What we know: Lighthouse checks tabindex; full keyboard testing requires interaction
   - What's unclear: How to test focus order without manual navigation
   - Recommendation: Extract Lighthouse `tabindex` audit; document limitation for focus order

3. **Orphan page detection without sitemap**
   - What we know: Comparing crawl results to sitemap reveals orphans
   - What's unclear: What if site has no sitemap?
   - Recommendation: Use existing sitemap analyzer; mark orphan detection as "requires sitemap"

4. **Content area extraction accuracy**
   - What we know: Readability should analyze main content, not nav/footer
   - What's unclear: Heuristics for identifying main content vary by site
   - Recommendation: Prefer `<main>`, `<article>`; fall back to largest text block

## Sources

### Primary (HIGH confidence)
- Lighthouse source code: Audit IDs for accessibility, mobile, best practices
- Puppeteer documentation: https://pptr.dev/api/puppeteer.page.emulate - KnownDevices, setViewport
- text-readability-ts: https://github.com/boss4848/text-readability-ts - TypeScript readability scoring

### Secondary (MEDIUM confidence)
- Chrome Developers docs: https://developer.chrome.com/docs/lighthouse/accessibility/scoring - Audit weights
- MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/nav - Semantic structure
- HTML5 obsolete elements: W3C spec references in WebSearch results

### Tertiary (LOW confidence)
- Crawl trap detection patterns: SEO blog posts (need validation against real sites)
- Click depth best practices: "3 clicks from homepage" guideline (varies by site)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing installed packages + one new verified package
- Architecture: HIGH - Follows established analyzer patterns from Phase 2
- Lighthouse extraction: HIGH - Verified audit IDs from official documentation
- Readability: HIGH - Verified text-readability-ts API from GitHub
- Crawlability: MEDIUM - Single-page analysis is limited; multi-page needs architecture decision
- Pitfalls: HIGH - Based on existing codebase patterns and documented issues

**Research date:** 2026-01-21
**Valid until:** 2026-02-21 (30 days - stable domain)

## Requirement Coverage Summary

| Req | Method | Confidence | Notes |
|-----|--------|------------|-------|
| MOB-01 | Cheerio viewport extraction | HIGH | Simple meta tag check |
| MOB-02 | Lighthouse rawAudits extraction | HIGH | Already running |
| UX-01 | Cheerio nav element detection | HIGH | Standard HTML parsing |
| UX-02 | Cheerio link styling analysis | MEDIUM | May need computed styles |
| UX-03 | Requires multi-page crawl | LOW | Single-page limited |
| UX-04 | Cheerio semantic structure | HIGH | Check header/main/footer/nav |
| CONT-01 | Lighthouse color-contrast audit | HIGH | Already in rawAudits |
| CONT-02 | text-readability-ts | HIGH | Verified API |
| CONT-03 | Extend existing heading-analyzer | HIGH | Already built |
| CONT-04 | Cheerio text density analysis | HIGH | Text vs markup ratio |
| BEST-01 | Cheerio doctype + obsolete tags | HIGH | Simple string checks |
| BEST-02 | Lighthouse accessibility audits | HIGH | 40+ audits available |
| BEST-03 | Lighthouse tabindex + Cheerio | MEDIUM | Partial coverage |
| BEST-04 | Requires multi-page crawl | LOW | Single-page limited |
| BEST-05 | Puppeteer redirect following | MEDIUM | Need request interception |
| RESP-01 | Puppeteer viewport emulation | HIGH | Well-documented API |
| CRAWL-01 | Cheerio internal link extraction | HIGH | Standard parsing |
| CRAWL-02 | Requires sitemap + crawl | LOW | Needs sitemap comparison |
| CRAWL-03 | URL pattern detection | MEDIUM | Heuristic-based |
