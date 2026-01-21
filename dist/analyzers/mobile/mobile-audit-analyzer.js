/**
 * Mobile audit analyzer.
 * Implements MOB-02: Extract mobile audit data from Lighthouse rawAudits.
 */
/**
 * Extract mobile audit data from Lighthouse raw audits.
 *
 * @param rawAudits - Raw audits object from Lighthouse result
 * @returns Mobile audit analysis result
 */
export function extractMobileAudit(rawAudits) {
    const findings = [];
    const recommendations = [];
    // Extract tap targets audit
    const tapTargetsAudit = rawAudits['tap-targets'];
    const tapTargetsPassed = tapTargetsAudit?.score === 1;
    const tapTargetsItems = tapTargetsAudit?.details?.items || [];
    const tapTargets = {
        passed: tapTargetsPassed,
        totalTargets: Array.isArray(tapTargetsItems) ? tapTargetsItems.length : 0,
        tooSmallTargets: tapTargetsPassed ? 0 : (Array.isArray(tapTargetsItems) ? tapTargetsItems.length : 0),
        displayValue: tapTargetsAudit?.displayValue || null,
    };
    // Extract font size audit
    const fontSizeAudit = rawAudits['font-size'];
    const fontSizePassed = fontSizeAudit?.score === 1;
    const fontSizeDetails = fontSizeAudit?.details;
    const legiblePercentage = fontSizeDetails?.items?.[0]?.percentOfVisibleText;
    const fontSize = {
        passed: fontSizePassed,
        legibleTextPercentage: legiblePercentage ?? (fontSizePassed ? 100 : 0),
        displayValue: fontSizeAudit?.displayValue || null,
    };
    // Extract content width audit
    const contentWidthAudit = rawAudits['content-width'];
    const contentWidthPassed = contentWidthAudit?.score === 1;
    const contentWidth = {
        passed: contentWidthPassed,
        displayValue: contentWidthAudit?.displayValue || null,
    };
    // Extract meta viewport audit from Lighthouse
    const viewportAudit = rawAudits['viewport'];
    const viewportPassed = viewportAudit?.score === 1;
    const viewportWarnings = viewportAudit?.warnings || [];
    const metaViewport = {
        passed: viewportPassed,
        warnings: Array.isArray(viewportWarnings) ? viewportWarnings.map(String) : [],
    };
    // Generate findings based on audit results
    // Tap targets findings
    if (!tapTargets.passed) {
        findings.push({
            severity: 'warning',
            code: 'MOB_TAP_TARGETS_TOO_SMALL',
            message: `Tap targets are too small${tapTargets.displayValue ? `: ${tapTargets.displayValue}` : ''}`,
            details: 'Interactive elements should be at least 48x48 pixels with adequate spacing for touch users.',
        });
        recommendations.push({
            priority: 'medium',
            code: 'MOB_INCREASE_TAP_TARGETS',
            message: 'Increase tap target sizes for better mobile usability',
            codeExample: `/* Ensure buttons and links are at least 48x48px */
.button, a.nav-link {
  min-width: 48px;
  min-height: 48px;
  padding: 12px;
}

/* Add spacing between tap targets */
.menu-item + .menu-item {
  margin-top: 8px;
}`,
        });
    }
    // Font size findings
    if (!fontSize.passed) {
        findings.push({
            severity: 'warning',
            code: 'MOB_FONT_SIZE_TOO_SMALL',
            message: `Font sizes are too small for mobile${fontSize.displayValue ? `: ${fontSize.displayValue}` : ''}`,
            details: `Only ${fontSize.legibleTextPercentage.toFixed(1)}% of text uses a legible font size. Use at least 12px (preferably 16px) for body text.`,
        });
        recommendations.push({
            priority: 'medium',
            code: 'MOB_INCREASE_FONT_SIZE',
            message: 'Use legible font sizes on mobile devices',
            codeExample: `/* Use at least 16px for body text */
body {
  font-size: 16px;
  line-height: 1.5;
}

/* Ensure text is readable without zooming */
@media (max-width: 768px) {
  body {
    font-size: 16px; /* Don't go below 16px on mobile */
  }
  h1 { font-size: 24px; }
  h2 { font-size: 20px; }
}`,
        });
    }
    // Content width findings
    if (!contentWidth.passed) {
        findings.push({
            severity: 'warning',
            code: 'MOB_CONTENT_WIDTH_OVERFLOW',
            message: 'Content is wider than the viewport',
            details: 'Page content requires horizontal scrolling on mobile devices. Ensure content fits within the viewport width.',
        });
        recommendations.push({
            priority: 'high',
            code: 'MOB_FIX_CONTENT_WIDTH',
            message: 'Ensure content fits within viewport width',
            codeExample: `/* Prevent content overflow */
* {
  box-sizing: border-box;
}

img, video, iframe {
  max-width: 100%;
  height: auto;
}

/* Avoid fixed widths that exceed mobile screens */
.container {
  width: 100%;
  max-width: 1200px;
  padding: 0 16px;
}

/* Handle overflow for code blocks and tables */
pre, table {
  overflow-x: auto;
  max-width: 100%;
}`,
        });
    }
    // Meta viewport findings (from Lighthouse, complements our viewport-analyzer)
    if (!metaViewport.passed) {
        findings.push({
            severity: 'error',
            code: 'MOB_LIGHTHOUSE_VIEWPORT_FAIL',
            message: 'Lighthouse viewport audit failed',
            details: metaViewport.warnings.length > 0
                ? metaViewport.warnings.join('. ')
                : 'Page does not have a valid viewport meta tag or it is not configured correctly.',
        });
    }
    // Add warnings from Lighthouse viewport audit
    for (const warning of metaViewport.warnings) {
        findings.push({
            severity: 'info',
            code: 'MOB_LIGHTHOUSE_VIEWPORT_WARNING',
            message: warning,
        });
    }
    return {
        tapTargets,
        fontSize,
        contentWidth,
        metaViewport,
        findings,
        recommendations,
    };
}
//# sourceMappingURL=mobile-audit-analyzer.js.map