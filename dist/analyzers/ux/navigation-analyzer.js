/**
 * UX-01: Navigation structure analyzer.
 * Analyzes navigation elements, aria labels, and link structure for usability.
 */
/**
 * Check if element is a skip-to-content link.
 */
function isSkipLink($, element) {
    const $el = $(element);
    const href = $el.attr('href') || '';
    const text = $el.text().toLowerCase().trim();
    // Check href points to an anchor
    const hasAnchorHref = href.startsWith('#');
    // Check text suggests skip link
    const skipLinkPatterns = [
        'skip to content',
        'skip to main',
        'skip navigation',
        'skip to main content',
        'skip nav',
    ];
    const hasSkipText = skipLinkPatterns.some((pattern) => text.includes(pattern));
    return hasAnchorHref && hasSkipText;
}
/**
 * Determine the type of navigation based on context.
 */
function getNavigationType($, element) {
    const $el = $(element);
    const ariaLabel = ($el.attr('aria-label') || '').toLowerCase();
    const role = $el.attr('role');
    // Check aria-label for hints
    if (ariaLabel.includes('main') || ariaLabel.includes('primary')) {
        return 'main';
    }
    if (ariaLabel.includes('secondary') || ariaLabel.includes('sub')) {
        return 'secondary';
    }
    if (ariaLabel.includes('footer') || ariaLabel.includes('site')) {
        return 'footer';
    }
    if (ariaLabel.includes('breadcrumb')) {
        return 'breadcrumb';
    }
    // Check parent context
    if ($el.closest('header').length > 0) {
        return 'header';
    }
    if ($el.closest('footer').length > 0) {
        return 'footer';
    }
    if ($el.closest('aside').length > 0) {
        return 'sidebar';
    }
    // Check role
    if (role === 'navigation') {
        return 'generic';
    }
    return 'generic';
}
/**
 * Analyze navigation structure in an HTML document.
 * Checks for nav elements, aria labels, and navigation links.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Navigation analysis result with findings and recommendations
 */
export function analyzeNavigation($) {
    const findings = [];
    const recommendations = [];
    const navigations = [];
    // Find all nav elements
    const navElements = $('nav, [role="navigation"]');
    const navCount = navElements.length;
    let totalNavLinks = 0;
    let withAriaLabel = 0;
    let withoutAriaLabel = 0;
    let hasMainNav = false;
    navElements.each((_index, element) => {
        const $nav = $(element);
        const ariaLabel = $nav.attr('aria-label') || $nav.attr('aria-labelledby');
        const links = $nav.find('a');
        const linkCount = links.length;
        const type = getNavigationType($, element);
        if (type === 'main' || type === 'header') {
            hasMainNav = true;
        }
        const hasAriaLabelAttr = !!ariaLabel;
        if (hasAriaLabelAttr) {
            withAriaLabel++;
        }
        else {
            withoutAriaLabel++;
        }
        totalNavLinks += linkCount;
        navigations.push({
            type,
            ariaLabel: ariaLabel || null,
            linkCount,
            hasAriaLabel: hasAriaLabelAttr,
        });
    });
    // Check for skip-to-content link
    const allLinks = $('a');
    let hasSkipLink = false;
    allLinks.each((_index, element) => {
        if (isSkipLink($, element)) {
            hasSkipLink = true;
            return false; // Break the loop
        }
    });
    // Generate findings
    // No navigation elements
    if (navCount === 0) {
        findings.push({
            severity: 'warning',
            code: 'UX_NO_NAV_ELEMENTS',
            message: 'No navigation elements found on the page',
            details: 'Using semantic <nav> elements helps screen readers identify navigation regions.',
        });
        recommendations.push({
            priority: 'high',
            code: 'UX_ADD_NAV_ELEMENTS',
            message: 'Wrap navigation links in <nav> elements',
            codeExample: `<nav aria-label="Main navigation">
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/about">About</a></li>
  </ul>
</nav>`,
        });
    }
    // Multiple navs without aria-labels
    if (navCount > 1 && withoutAriaLabel > 0) {
        findings.push({
            severity: 'warning',
            code: 'UX_NAV_MISSING_ARIA_LABELS',
            message: `${withoutAriaLabel} of ${navCount} navigation elements missing aria-label`,
            details: 'When multiple nav elements exist, each should have a unique aria-label to distinguish them for screen reader users.',
        });
        recommendations.push({
            priority: 'medium',
            code: 'UX_ADD_NAV_ARIA_LABELS',
            message: 'Add unique aria-label to each navigation element',
            codeExample: `<nav aria-label="Main navigation">...</nav>
<nav aria-label="Footer navigation">...</nav>`,
        });
    }
    // Single nav without aria-label (lower severity)
    if (navCount === 1 && withoutAriaLabel === 1) {
        findings.push({
            severity: 'info',
            code: 'UX_SINGLE_NAV_NO_LABEL',
            message: 'Single navigation element without aria-label',
            details: 'While optional for single nav elements, aria-label provides additional context.',
        });
        recommendations.push({
            priority: 'low',
            code: 'UX_ADD_NAV_ARIA_LABEL',
            message: 'Consider adding aria-label for clarity',
            codeExample: '<nav aria-label="Main navigation">...</nav>',
        });
    }
    // No skip link
    if (!hasSkipLink) {
        findings.push({
            severity: 'info',
            code: 'UX_NO_SKIP_LINK',
            message: 'No skip-to-content link found',
            details: 'Skip links allow keyboard users to bypass navigation and jump directly to main content.',
        });
        recommendations.push({
            priority: 'medium',
            code: 'UX_ADD_SKIP_LINK',
            message: 'Add a skip-to-content link as the first focusable element',
            codeExample: `<a href="#main-content" class="skip-link">Skip to main content</a>
<!-- ... navigation ... -->
<main id="main-content">
  <!-- page content -->
</main>`,
        });
    }
    // No main navigation identified
    if (navCount > 0 && !hasMainNav) {
        findings.push({
            severity: 'info',
            code: 'UX_NO_MAIN_NAV_IDENTIFIED',
            message: 'No primary navigation identified',
            details: 'Consider labeling your main navigation with aria-label="Main navigation" for better accessibility.',
        });
    }
    // Good navigation structure
    if (navCount > 0 && withAriaLabel === navCount && hasSkipLink) {
        findings.push({
            severity: 'info',
            code: 'UX_NAV_STRUCTURE_GOOD',
            message: 'Navigation structure follows accessibility best practices',
        });
    }
    return {
        navCount,
        navigations,
        totalNavLinks,
        withAriaLabel,
        withoutAriaLabel,
        hasMainNav,
        hasSkipLink,
        findings,
        recommendations,
    };
}
//# sourceMappingURL=navigation-analyzer.js.map