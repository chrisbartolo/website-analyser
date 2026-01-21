/**
 * Page hierarchy analyzer for user experience.
 * Implements UX-04: Analyze page hierarchy (semantic landmarks).
 *
 * Detects presence of HTML5 semantic elements:
 * - <header> - Page or section header
 * - <main> - Main content area (should be unique)
 * - <footer> - Page or section footer
 * - <nav> - Navigation sections
 * - <aside> - Sidebar or tangential content
 */
/**
 * Analyze page hierarchy using semantic HTML5 landmarks.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Page hierarchy analysis result
 */
export function analyzePageHierarchy($) {
    const findings = [];
    const recommendations = [];
    // Check for semantic landmarks
    const headerCount = $('header').length;
    const mainCount = $('main').length;
    const footerCount = $('footer').length;
    const navCount = $('nav').length;
    const asideCount = $('aside').length;
    const hasHeader = headerCount > 0;
    const hasMain = mainCount > 0;
    const hasFooter = footerCount > 0;
    const hasNav = navCount > 0;
    const hasAside = asideCount > 0;
    // Count total landmarks
    const landmarkCount = headerCount + mainCount + footerCount + navCount + asideCount;
    // Generate findings for missing critical landmarks
    if (!hasMain) {
        findings.push({
            severity: 'warning',
            code: 'UX_NO_MAIN_LANDMARK',
            message: 'Page is missing a <main> landmark',
            details: 'The <main> element identifies the primary content area. Screen readers use it to skip navigation and jump to content.',
        });
        recommendations.push({
            priority: 'high',
            code: 'UX_ADD_MAIN_LANDMARK',
            message: 'Wrap the main content area in a <main> element',
            codeExample: `<body>
  <header>...</header>
  <nav>...</nav>
  <main>
    <!-- Primary page content goes here -->
  </main>
  <footer>...</footer>
</body>`,
        });
    }
    // Check for multiple <main> elements (invalid)
    if (mainCount > 1) {
        findings.push({
            severity: 'error',
            code: 'UX_MULTIPLE_MAIN_LANDMARKS',
            message: `Page has ${mainCount} <main> elements`,
            details: 'There should be only one <main> element per page. Multiple <main> elements confuse assistive technologies.',
        });
        recommendations.push({
            priority: 'high',
            code: 'UX_USE_SINGLE_MAIN',
            message: 'Use only one <main> element per page',
        });
    }
    if (!hasHeader) {
        findings.push({
            severity: 'info',
            code: 'UX_NO_HEADER_LANDMARK',
            message: 'Page is missing a <header> landmark',
            details: 'The <header> element helps identify introductory content or navigation aids.',
        });
        recommendations.push({
            priority: 'low',
            code: 'UX_ADD_HEADER_LANDMARK',
            message: 'Consider adding a <header> element for the site banner/navigation',
        });
    }
    if (!hasFooter) {
        findings.push({
            severity: 'info',
            code: 'UX_NO_FOOTER_LANDMARK',
            message: 'Page is missing a <footer> landmark',
            details: 'The <footer> element typically contains copyright, contact info, and related links.',
        });
        recommendations.push({
            priority: 'low',
            code: 'UX_ADD_FOOTER_LANDMARK',
            message: 'Consider adding a <footer> element for page footer content',
        });
    }
    if (!hasNav) {
        findings.push({
            severity: 'warning',
            code: 'UX_NO_NAV_LANDMARK',
            message: 'Page is missing a <nav> landmark',
            details: 'The <nav> element identifies navigation sections and helps screen reader users find navigation quickly.',
        });
        recommendations.push({
            priority: 'medium',
            code: 'UX_ADD_NAV_LANDMARK',
            message: 'Wrap navigation links in a <nav> element',
            codeExample: `<nav aria-label="Main navigation">
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/about">About</a></li>
  </ul>
</nav>`,
        });
    }
    // Check if page has no landmarks at all
    if (landmarkCount === 0) {
        findings.push({
            severity: 'warning',
            code: 'UX_NO_LANDMARKS',
            message: 'Page has no semantic landmarks',
            details: 'Semantic landmarks (header, main, footer, nav, aside) improve accessibility and page structure.',
        });
        recommendations.push({
            priority: 'high',
            code: 'UX_ADD_LANDMARKS',
            message: 'Add semantic HTML5 landmarks to structure your page',
            codeExample: `<body>
  <header>Site header and branding</header>
  <nav>Navigation links</nav>
  <main>Primary content</main>
  <aside>Sidebar content (optional)</aside>
  <footer>Footer content</footer>
</body>`,
        });
    }
    return {
        hierarchy: {
            hasHeader,
            hasMain,
            hasFooter,
            hasNav,
            hasAside,
            landmarkCount,
        },
        findings,
        recommendations,
    };
}
//# sourceMappingURL=hierarchy-analyzer.js.map