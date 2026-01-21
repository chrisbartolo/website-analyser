# Pitfalls Research: Website Analysis CLI Tool

**Domain:** Website analysis/audit tools with multi-category grading
**Researched:** 2026-01-21
**Confidence:** MEDIUM-HIGH (multiple authoritative sources cross-referenced)

---

## Critical Pitfalls

Mistakes that cause rewrites, major issues, or fundamentally broken tools.

### 1. Headless Browser Memory Leaks

**What goes wrong:** Long-running processes using Puppeteer or Playwright accumulate memory until the system runs out of RAM. The OS out-of-memory killer starts terminating processes randomly, causing crashes and service instability.

**Why it happens:** Chrome/Chromium has well-documented memory leak issues. Each page navigation, even simple operations like opening and closing pages in a loop, grows memory. Running 10+ analyses can consume 400MB+ in under 20 minutes.

**Consequences:**
- Tool crashes mid-analysis with no output
- Server/CLI becomes unresponsive
- Orphaned Chrome processes persist after crashes
- Unreliable for professional client audits

**Prevention:**
- Use incognito browser contexts instead of new browser instances per request
- Implement `browser.close()` (not `disconnect()`) with proper signal handling
- Set page timeouts and resource limits
- Disable unnecessary features: `page.setJavaScriptEnabled(false)` where possible
- Block images/media when not needed for analysis
- Implement process monitoring and automatic restart on memory threshold

**Detection (warning signs):**
- Memory usage grows linearly with each analysis
- Tool slows down after multiple sequential runs
- Chrome processes visible in task manager after tool exits

**Phase recommendation:** Address in Phase 1 (core infrastructure). This is foundational - memory issues compound and make all other testing unreliable.

**Sources:** [Puppeteer Memory Leak Journey](https://medium.com/@matveev.dina/the-hidden-cost-of-headless-browsers-a-puppeteer-memory-leak-journey-027e41291367), [Puppeteer Issue #5893](https://github.com/puppeteer/puppeteer/issues/5893)

---

### 2. Scoring System Without Context

**What goes wrong:** Tool assigns grades based on absolute thresholds without considering website context. A news site gets penalized for things normal for news sites. An e-commerce site gets dinged for features standard in e-commerce.

**Why it happens:** Developers create universal scoring rubrics assuming all websites should meet identical standards. Google explicitly warns against this: "Tool scores often lack context for individual sites."

**Consequences:**
- False positives flood the report
- Users lose trust in the tool's judgment
- "A" grades for genuinely poor sites, "C" grades for excellent ones
- Professional credibility destroyed when client's competitor gets higher score for worse site

**Prevention:**
- Implement website type detection (e-commerce, blog, SPA, portfolio, etc.)
- Adjust scoring weights based on detected type
- Flag scores as "typical for this site type" vs "atypical"
- Provide context in recommendations: "This matters because your site is [type]"
- Allow manual site type override

**Detection (warning signs):**
- Well-known quality sites getting poor scores
- Scores don't correlate with real user experience
- Client pushback on obviously wrong assessments

**Phase recommendation:** Address in Phase 2 (scoring engine design). Must be baked into architecture before individual category analyzers are built.

**Sources:** [Google Warns Against SEO Audit Tool Scores](https://www.searchenginejournal.com/google-warns-against-relying-on-seo-audit-tool-scores/560190/), [Common SEO Audit Mistakes](https://misspepper.ai/seo-solutions/website-optimization/common-SEO-audit-mistakes/)

---

### 3. Dynamic Content Blindness

**What goes wrong:** Analyzer only reads initial HTML, missing all JavaScript-rendered content. For SPAs and React/Angular/Vue sites, this means analyzing an empty shell.

**Why it happens:** Traditional scrapers use simple HTTP requests that return raw HTML before JavaScript execution. Modern websites load 80%+ of visible content via JavaScript.

**Consequences:**
- SEO analysis misses actual page content
- Content architecture analysis is meaningless
- Mobile analysis fails (responsive JS often loads mobile layouts)
- Tool appears broken for modern websites

**Prevention:**
- Always use headless browser (Puppeteer/Playwright) for content analysis
- Wait for network idle, not just DOM ready
- Wait for specific elements, not arbitrary timeouts
- Detect SPA frameworks and adjust waiting strategy
- Implement multiple render checkpoints

**Detection (warning signs):**
- Reports showing "no content found" for content-rich sites
- SEO reports missing obvious page titles/descriptions
- Discrepancy between what tool reports and what you see in browser

**Phase recommendation:** Address in Phase 1 (crawler infrastructure). This determines which sites your tool can analyze at all.

**Sources:** [9 Web Scraping Challenges](https://www.octoparse.com/blog/9-web-scraping-challenges), [Firecrawl Common Mistakes](https://www.firecrawl.dev/blog/web-scraping-mistakes-and-fixes)

---

### 4. Generic Recommendations Without Actionability

**What goes wrong:** Tool outputs "Improve page speed" or "Add meta descriptions" without specifics. Users don't know what to actually do.

**Why it happens:** Developers focus on detection (finding issues) not remediation (explaining fixes). Easier to flag problems than explain solutions.

**Consequences:**
- Reports feel like checklists, not guidance
- Non-technical clients can't act on recommendations
- Tool provides no value over free alternatives
- Professional audit feels amateurish

**Prevention:**
- Every finding must include: What, Where, Why, How
- Provide code snippets for technical fixes
- Prioritize recommendations by impact
- Group related issues into actionable tasks
- Include estimated difficulty (quick fix vs major change)

**Detection (warning signs):**
- Recommendations read like error messages
- No difference between "Critical" and "Minor" findings
- Client asks "what do I actually do about this?"

**Phase recommendation:** Address when building each category analyzer. Template the recommendation format early and enforce it.

**Sources:** [Why SEO Audits Fail](https://searchengineland.com/why-ecommerce-seo-audits-fail-467262), [SEO Audit Mistakes](https://acclaim.agency/blog/common-website-audit-mistakes-and-how-to-avoid-them)

---

## Common Mistakes

Mistakes that cause delays, technical debt, or degraded quality.

### 5. Lab Data vs Field Data Confusion

**What goes wrong:** Tool shows excellent performance scores that don't match real user experience. Or vice versa - shows poor scores for sites users find fast.

**Why it happens:** Lab tests (synthetic) run under controlled conditions - fast CPU, good network. Field data reflects actual users on various devices and connections.

**Consequences:**
- Performance grades mislead clients
- Optimizations based on lab data don't help real users
- Credibility issues when scores contradict reality

**Prevention:**
- Clearly label all metrics as "Lab" or "Field" data
- Explain the difference in reports
- Use throttling to simulate real conditions (4x CPU slowdown, 3G network)
- Where possible, integrate CrUX (Chrome User Experience Report) field data
- Run multiple tests and average results

**Detection (warning signs):**
- Scores vary wildly between test runs
- Local test scores differ from PageSpeed Insights
- Clients report "but my site feels fast"

**Phase recommendation:** Address in Performance analyzer phase. Design metric collection with this distinction from the start.

**Sources:** [Lighthouse Limitations](https://www.reffine.com/en/blog/Limitations-of-Lighthouse-and-PageSpeed-Insights-Real-User-Monitoring-Perspective), [PageSpeed vs Lighthouse](https://www.debugbear.com/blog/why-is-my-lighthouse-score-different-from-pagespeed-insights)

---

### 6. Accessibility Overreliance on Automation

**What goes wrong:** Tool reports "100% accessible" when automated checks pass, but site is actually inaccessible. Or floods report with false positives.

**Why it happens:** Automated accessibility testing only catches 20-40% of real issues. Many WCAG requirements need human judgment.

**Consequences:**
- False confidence in accessibility compliance
- ADA lawsuit exposure for clients trusting the tool
- Missed issues like poor focus order, confusing navigation
- Alert fatigue from false positives

**Prevention:**
- Explicitly state limitations: "Automated testing covers ~30% of accessibility issues"
- Flag items that require manual review
- Focus on high-confidence detectable issues (contrast, alt text presence, heading structure)
- Don't claim WCAG compliance, claim "automated checks passed"
- Recommend manual audit for full compliance

**Detection (warning signs):**
- Tool gives high accessibility scores to obviously inaccessible sites
- Reports flag valid ARIA implementations as errors
- No mention of keyboard navigation testing

**Phase recommendation:** Address when building Accessibility/Best Practices analyzer. Set expectations in output template.

**Sources:** [W3C Accessibility Evaluation Tools](https://www.w3.org/WAI/test-evaluate/tools/list/), [AudioEye WCAG Audit Guide](https://www.audioeye.com/post/wcag-audit/)

---

### 7. Rate Limiting and IP Blocking Ignorance

**What goes wrong:** Tool gets blocked by target websites. Analysis fails mid-crawl. Worse: client's IP gets blacklisted from important services.

**Why it happens:** Aggressive crawling triggers anti-bot systems. Not respecting robots.txt or crawl-delay signals.

**Consequences:**
- Failed analyses with no results
- Client IP banned from target sites
- Tool flagged as malicious
- Legal/ethical concerns

**Prevention:**
- Always check and respect robots.txt
- Implement configurable crawl delay (default 1-2 seconds)
- Use identifiable User-Agent with contact info
- Implement exponential backoff on rate limit errors
- Cache results to minimize repeat requests
- Limit crawl depth and page count

**Detection (warning signs):**
- HTTP 429 (Too Many Requests) errors
- HTTP 403 (Forbidden) errors mid-crawl
- Analyses of same site work sometimes, fail others
- Cloudflare/bot-check pages in results

**Phase recommendation:** Address in Phase 1 (crawler infrastructure). Build respectful crawling from day one.

**Sources:** [GumGum Robots.txt at Scale](https://medium.com/gumgum-tech/respecting-robots-exclusion-protocol-or-robots-txt-at-scale-60ee57dc1295), [Web Scraping Best Practices](https://research.aimultiple.com/web-scraping-best-practices/)

---

### 8. HTML Report Brittleness

**What goes wrong:** Reports break across email clients, look wrong on mobile, or fail to render large datasets.

**Why it happens:** HTML/CSS rendering varies dramatically across platforms. PDF generation for large reports hits memory limits.

**Consequences:**
- Unprofessional appearance damages credibility
- Reports unusable on client's preferred platform
- Large audits fail to generate

**Prevention:**
- Test reports in multiple email clients (Outlook, Gmail, Apple Mail)
- Use inline CSS for email compatibility
- Implement responsive design for mobile viewing
- Paginate large reports
- Use minification for large outputs
- Consider progressive loading for web-based reports

**Detection (warning signs):**
- Reports look different in browser vs email
- Styles break on mobile
- Large site analysis crashes during report generation

**Phase recommendation:** Address in Report Generation phase. Build report templates with cross-platform testing from the start.

**Sources:** [HTML Report Development](https://www.finereport.com/en/reporting-tools/html-report.html), [Common PDF Generation Pitfalls](https://reportgen.io/blog/common-pitfalls)

---

### 9. Score Inconsistency Between Runs

**What goes wrong:** Same site analyzed twice gets different grades. A today, B- tomorrow.

**Why it happens:** Network conditions vary. Server response times fluctuate. Cache states differ. Third-party resources load differently.

**Consequences:**
- Users can't trust the grades
- Impossible to track progress over time
- Client disputes findings with "but I got A last week"

**Prevention:**
- Run multiple tests per analysis (3-5 runs)
- Report average/median scores with variance
- Implement warm-up request before testing
- Control for cache (test both cached and uncached)
- Document variability expectations (10-15 point variance is normal)

**Detection (warning signs):**
- Grades fluctuate more than one letter between runs
- Performance scores especially volatile
- Results don't reproduce

**Phase recommendation:** Address in scoring engine design. Build statistical rigor into grading methodology.

**Sources:** [Lighthouse Score Variability](https://www.digidop.com/tools/lighthouse), [SEMrush Site Health Calculation](https://www.semrush.com/kb/114-total-score)

---

### 10. Security Scanner False Positives

**What goes wrong:** Tool flags secure configurations as vulnerabilities, or misses real issues. Users either ignore all warnings or waste time on non-issues.

**Why it happens:** Security scanning requires deep context. Generic pattern matching produces high false positive rates.

**Consequences:**
- Alert fatigue leads to ignored real vulnerabilities
- Wasted time investigating non-issues
- False confidence from clean scans
- Reputation damage from incorrect vulnerability reports

**Prevention:**
- Use conservative detection (prefer false negatives over false positives for security)
- Provide confidence levels for each finding
- Link to authoritative sources for each security check
- Focus on objectively verifiable issues (missing headers, exposed files)
- Avoid "might be vulnerable" language without evidence

**Detection (warning signs):**
- Modern secure sites flagged with multiple "vulnerabilities"
- Known-vulnerable sites getting clean reports
- Users reporting "this isn't actually a problem"

**Phase recommendation:** Address when building Security analyzer. Prioritize precision over recall.

**Sources:** [False Positives in Web Security](https://www.invicti.com/blog/web-security/false-positives-web-application-security), [Edgescan False Positive Challenge](https://www.edgescan.com/the-legacy-challenge-of-false-positives-in-vulnerability-and-exposure-detection/)

---

## Minor Pitfalls

Mistakes that cause annoyance but are fixable.

### 11. Overly Technical Output

**What goes wrong:** Reports filled with jargon like "LCP exceeds P75 threshold" that non-technical clients can't understand.

**Prevention:** Include plain-language summaries. Define technical terms on first use. Provide executive summary for stakeholders.

---

### 12. Missing Progress Indication

**What goes wrong:** CLI appears frozen during long analyses. Users kill process thinking it's stuck.

**Prevention:** Implement progress bars, status messages, estimated time remaining.

---

### 13. No Offline/Cached Mode

**What goes wrong:** Every analysis requires full re-crawl. Testing the same site repeatedly wastes time and risks rate limiting.

**Prevention:** Cache page content with configurable TTL. Allow force-refresh flag.

---

### 14. Ignoring Redirects

**What goes wrong:** Tool analyzes redirect page instead of final destination. Or fails entirely on redirected URLs.

**Prevention:** Follow redirects automatically. Report redirect chain as finding. Handle both www and non-www.

---

### 15. Single URL Focus

**What goes wrong:** Tool only analyzes the exact URL provided, missing that homepage issues affect entire site.

**Prevention:** Optionally crawl related pages (homepage, key landing pages). Allow depth configuration.

---

## Prevention Strategy Summary

| Pitfall | Prevention Phase | Key Action |
|---------|------------------|------------|
| Memory leaks | Phase 1 | Use browser contexts, implement cleanup |
| Context-blind scoring | Phase 2 | Detect site type, adjust weights |
| Dynamic content miss | Phase 1 | Always use headless browser with waits |
| Generic recommendations | All phases | Template: What/Where/Why/How |
| Lab vs field confusion | Performance phase | Label metrics, use throttling |
| Accessibility overreliance | Best Practices phase | State limitations clearly |
| Rate limiting | Phase 1 | Respect robots.txt, implement delays |
| Report brittleness | Report phase | Cross-platform testing |
| Score inconsistency | Phase 2 | Multiple runs, report variance |
| Security false positives | Security phase | Conservative detection |

---

## Warning Signs Checklist

Use this during development to catch pitfalls early:

**Infrastructure:**
- [ ] Memory usage stable after 10+ sequential analyses
- [ ] Tool gracefully handles target site being down
- [ ] Redirects followed correctly
- [ ] Rate limiting respected and recoverable

**Analysis Quality:**
- [ ] SPA sites analyzed correctly (content visible)
- [ ] Scores stable within 15% across multiple runs
- [ ] Known-good sites score well
- [ ] Known-bad sites score poorly

**Output Quality:**
- [ ] Non-technical person can understand report
- [ ] Every recommendation is actionable
- [ ] Report renders correctly on mobile
- [ ] Large site analysis completes without crash

---

## Phase Recommendations

### Phase 1: Core Infrastructure
Address first (blocking issues):
- Headless browser setup with memory management
- Robots.txt respect and rate limiting
- Dynamic content rendering
- Redirect handling

### Phase 2: Scoring Engine
Address second (foundational):
- Site type detection
- Contextual scoring weights
- Multi-run averaging
- Score variance reporting

### Phase 3-N: Individual Analyzers
Address per-analyzer:
- Actionable recommendation templates
- Lab vs field distinction (Performance)
- Automation limitations disclosure (Accessibility)
- Conservative detection (Security)

### Final Phase: Report Generation
Address last:
- Cross-platform testing
- Mobile responsiveness
- Large report handling
- Progress indication

---

## Sources

- [Puppeteer Memory Leak Journey](https://medium.com/@matveev.dina/the-hidden-cost-of-headless-browsers-a-puppeteer-memory-leak-journey-027e41291367)
- [Google Warns Against SEO Audit Tool Scores](https://www.searchenginejournal.com/google-warns-against-relying-on-seo-audit-tool-scores/560190/)
- [9 Web Scraping Challenges - Octoparse](https://www.octoparse.com/blog/9-web-scraping-challenges)
- [Why Ecommerce SEO Audits Fail](https://searchengineland.com/why-ecommerce-seo-audits-fail-467262)
- [Lighthouse Limitations - Reffine](https://www.reffine.com/en/blog/Limitations-of-Lighthouse-and-PageSpeed-Insights-Real-User-Monitoring-Perspective)
- [W3C Accessibility Evaluation Tools](https://www.w3.org/WAI/test-evaluate/tools/list/)
- [Robots.txt at Scale - GumGum](https://medium.com/gumgum-tech/respecting-robots-exclusion-protocol-or-robots-txt-at-scale-60ee57dc1295)
- [HTML Report Development - FineReport](https://www.finereport.com/en/reporting-tools/html-report.html)
- [False Positives in Web Security - Invicti](https://www.invicti.com/blog/web-security/false-positives-web-application-security)
- [Common Web Analytics Mistakes](https://www.commonground.digital/blog/common-web-analytics-mistakes/)
- [Web Scraping Errors - ScraperAPI](https://www.scraperapi.com/blog/web-scraping-errors/)
