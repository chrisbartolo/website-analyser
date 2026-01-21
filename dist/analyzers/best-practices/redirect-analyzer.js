/**
 * Redirect chain analyzer for best practices.
 * Implements BEST-05: Analyze redirect chains.
 */
/**
 * Analyze redirect chain for the current page.
 *
 * @param requestedUrl - Originally requested URL
 * @param finalUrl - Final URL after redirects
 * @param redirectHistory - Array of intermediate URLs (if available)
 * @returns Redirect analysis result
 */
export function analyzeRedirects(requestedUrl, finalUrl, redirectHistory = []) {
    const findings = [];
    const recommendations = [];
    // Calculate chain length (1 = no redirects, 2 = one redirect, etc.)
    const chainLength = redirectHistory.length > 0
        ? redirectHistory.length
        : (requestedUrl !== finalUrl ? 1 : 0);
    const intermediateUrls = redirectHistory.slice(0, -1); // Exclude final URL
    // Generate findings based on chain length
    if (chainLength > 3) {
        findings.push({
            severity: 'error',
            code: 'BEST_REDIRECT_CHAIN_LONG',
            message: `Long redirect chain detected: ${chainLength} redirect(s)`,
            details: `Redirects: ${requestedUrl} -> ${intermediateUrls.join(' -> ')} -> ${finalUrl}. Long chains slow page loads.`,
        });
        recommendations.push({
            priority: 'high',
            code: 'BEST_SHORTEN_REDIRECT_CHAIN',
            message: 'Reduce redirect chain to direct links',
            codeExample: `<!-- Instead of redirecting A -> B -> C -> D -->
<!-- Link directly to the final destination -->
<a href="${finalUrl}">Link text</a>`,
        });
    }
    else if (chainLength > 1) {
        findings.push({
            severity: 'warning',
            code: 'BEST_REDIRECT_CHAIN',
            message: `Redirect chain detected: ${chainLength} redirect(s)`,
            details: `Page required ${chainLength} redirect(s) to reach final URL.`,
        });
        recommendations.push({
            priority: 'medium',
            code: 'BEST_REDUCE_REDIRECTS',
            message: 'Minimize redirects where possible',
        });
    }
    else if (chainLength === 1) {
        findings.push({
            severity: 'info',
            code: 'BEST_SINGLE_REDIRECT',
            message: 'Page uses one redirect',
            details: `${requestedUrl} redirects to ${finalUrl}`,
        });
    }
    // Check for HTTP -> HTTPS redirect (good but note it)
    if (requestedUrl.startsWith('http://') && finalUrl.startsWith('https://')) {
        findings.push({
            severity: 'info',
            code: 'BEST_HTTP_TO_HTTPS_REDIRECT',
            message: 'HTTP to HTTPS redirect in place',
            details: 'Good practice - site enforces HTTPS.',
        });
    }
    // Check for www/non-www redirect
    const requestedHasWww = requestedUrl.includes('://www.');
    const finalHasWww = finalUrl.includes('://www.');
    if (requestedHasWww !== finalHasWww && chainLength > 0) {
        findings.push({
            severity: 'info',
            code: 'BEST_WWW_REDIRECT',
            message: `www/${requestedHasWww ? 'non-www' : 'www'} redirect detected`,
            details: requestedHasWww
                ? 'Site redirects from www to non-www version'
                : 'Site redirects from non-www to www version',
        });
    }
    return {
        redirects: {
            chainLength,
            finalUrl: chainLength > 0 ? finalUrl : null,
            intermediateUrls,
        },
        findings,
        recommendations,
    };
}
//# sourceMappingURL=redirect-analyzer.js.map