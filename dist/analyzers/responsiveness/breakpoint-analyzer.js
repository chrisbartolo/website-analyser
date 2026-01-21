/**
 * Breakpoint analyzer for responsive design testing.
 * Tests layout at mobile (375px), tablet (768px), and desktop (1024px) viewports
 * to detect horizontal overflow and responsive design issues.
 * RESP-01: Breakpoint testing
 */
/**
 * Standard breakpoint configurations.
 */
export const BREAKPOINTS = {
    mobile: { width: 375, height: 667, label: 'Mobile' },
    tablet: { width: 768, height: 1024, label: 'Tablet' },
    desktop: { width: 1024, height: 768, label: 'Desktop' },
};
/**
 * Check if page has horizontal overflow at current viewport.
 *
 * @param page - Puppeteer page instance
 * @returns Object with overflow status and dimensions
 */
async function checkHorizontalOverflow(page) {
    return page.evaluate(() => {
        const scrollWidth = document.documentElement.scrollWidth;
        const viewportWidth = window.innerWidth;
        return {
            hasOverflow: scrollWidth > viewportWidth,
            scrollWidth,
            viewportWidth,
        };
    });
}
/**
 * Analyze breakpoints by testing layout at standard responsive widths.
 * Tests mobile (375px), tablet (768px), and desktop (1024px) viewports
 * and detects horizontal overflow issues.
 *
 * @param page - Puppeteer page instance (should already have the page loaded)
 * @returns Breakpoint analysis result with findings and recommendations
 */
export async function analyzeBreakpoints(page) {
    const findings = [];
    const recommendations = [];
    const breakpointResults = [];
    // Store original viewport to restore after testing
    const originalViewport = page.viewport();
    try {
        // Test each breakpoint
        for (const [name, config] of Object.entries(BREAKPOINTS)) {
            const breakpointName = name;
            // Set viewport to breakpoint dimensions
            await page.setViewport({
                width: config.width,
                height: config.height,
            });
            // Wait for layout to stabilize after viewport change
            await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));
            // Check for horizontal overflow
            const overflowResult = await checkHorizontalOverflow(page);
            const result = {
                breakpoint: breakpointName,
                width: config.width,
                height: config.height,
                hasHorizontalOverflow: overflowResult.hasOverflow,
            };
            if (overflowResult.hasOverflow) {
                result.scrollWidth = overflowResult.scrollWidth;
                result.viewportWidth = overflowResult.viewportWidth;
            }
            breakpointResults.push(result);
        }
        // Calculate overflow count
        const overflowCount = breakpointResults.filter((r) => r.hasHorizontalOverflow).length;
        const isResponsive = overflowCount === 0;
        // Generate findings for overflow issues
        for (const result of breakpointResults) {
            if (result.hasHorizontalOverflow) {
                const config = BREAKPOINTS[result.breakpoint];
                findings.push({
                    severity: 'warning',
                    code: `RESP_OVERFLOW_${result.breakpoint.toUpperCase()}`,
                    message: `Horizontal overflow detected at ${config.label} breakpoint (${result.width}px)`,
                    details: `Content width (${result.scrollWidth}px) exceeds viewport width (${result.viewportWidth}px). This causes horizontal scrolling on ${config.label.toLowerCase()} devices.`,
                });
            }
        }
        // Generate recommendations if issues found
        if (overflowCount > 0) {
            recommendations.push({
                priority: 'high',
                code: 'RESP_FIX_OVERFLOW',
                message: 'Fix horizontal overflow issues for responsive design',
                codeExample: `/* Use responsive units and max-width */
.container {
  max-width: 100%;
  overflow-x: hidden;
}

/* Use viewport-relative units */
.element {
  width: 100vw;
  max-width: 100%;
}

/* Check for fixed widths causing overflow */
img, video, iframe {
  max-width: 100%;
  height: auto;
}`,
            });
            if (breakpointResults.find((r) => r.breakpoint === 'mobile' && r.hasHorizontalOverflow)) {
                recommendations.push({
                    priority: 'high',
                    code: 'RESP_MOBILE_FIRST',
                    message: 'Implement mobile-first responsive design',
                    codeExample: `/* Start with mobile styles */
.element {
  width: 100%;
}

/* Add tablet styles */
@media (min-width: 768px) {
  .element {
    width: 50%;
  }
}

/* Add desktop styles */
@media (min-width: 1024px) {
  .element {
    width: 33%;
  }
}`,
                });
            }
        }
        // Add success finding if responsive
        if (isResponsive) {
            findings.push({
                severity: 'info',
                code: 'RESP_LAYOUT_OK',
                message: 'No horizontal overflow detected at standard breakpoints',
                details: 'Layout adapts correctly to mobile (375px), tablet (768px), and desktop (1024px) viewport widths.',
            });
        }
        return {
            breakpoints: breakpointResults,
            overflowCount,
            isResponsive,
            findings,
            recommendations,
        };
    }
    finally {
        // Restore original viewport if it was set
        if (originalViewport) {
            await page.setViewport(originalViewport);
        }
    }
}
//# sourceMappingURL=breakpoint-analyzer.js.map