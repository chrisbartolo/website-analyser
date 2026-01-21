#!/usr/bin/env node
import { Command, InvalidArgumentError } from 'commander';
import chalk from 'chalk';
import { validateUrl } from './validators.js';
import { createBrowserSession, closeBrowserSession } from '../browser/launcher.js';
import { fetchPageContent } from '../browser/page-fetcher.js';
import { createSpinner, logError } from '../utils/logger.js';
import { ensureDirectory } from '../utils/fs.js';
import { runAnalysis } from '../analyzer.js';
// Wrap validateUrl to throw Commander's InvalidArgumentError for clean error output
function validateUrlArg(value) {
    try {
        return validateUrl(value);
    }
    catch (error) {
        if (error instanceof Error) {
            throw new InvalidArgumentError(error.message);
        }
        throw error;
    }
}
/**
 * Get severity icon and color for a finding.
 */
function getSeverityDisplay(severity) {
    switch (severity) {
        case 'error':
            return { icon: 'x', color: chalk.red };
        case 'warning':
            return { icon: '!', color: chalk.yellow };
        case 'info':
            return { icon: 'i', color: chalk.blue };
    }
}
/**
 * Display findings in a formatted way.
 */
function displayFindings(findings) {
    if (findings.length === 0) {
        console.log(chalk.green(`  [ok] No issues found`));
        return;
    }
    for (const finding of findings) {
        const { icon, color } = getSeverityDisplay(finding.severity);
        console.log(color(`  [${icon}] ${finding.message}`));
        if (finding.details) {
            console.log(chalk.gray(`      ${finding.details}`));
        }
    }
}
/**
 * Display a generic section with header and findings.
 */
function displaySection(title, section) {
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log(chalk.cyan.bold(`  ${title.toUpperCase()}`));
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log();
    if (!section) {
        console.log(chalk.yellow(`  ${title} analysis unavailable`));
        console.log();
        return;
    }
    console.log(chalk.white.bold('  Findings:'));
    displayFindings(section.findings);
    console.log();
}
/**
 * Display the analysis results.
 */
function displayResults(result) {
    console.log();
    console.log(chalk.cyan.bold('='.repeat(60)));
    console.log(chalk.cyan.bold('  WEBSITE ANALYSIS REPORT'));
    console.log(chalk.cyan.bold('='.repeat(60)));
    console.log();
    console.log(chalk.white(`  URL: ${result.url}`));
    console.log(chalk.white(`  Analyzed at: ${result.analyzedAt.toISOString()}`));
    console.log();
    // Summary
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log(chalk.cyan.bold('  SUMMARY'));
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log();
    console.log(`  Total findings: ${result.summary.totalFindings}`);
    console.log(chalk.red(`    Errors:   ${result.summary.errors}`));
    console.log(chalk.yellow(`    Warnings: ${result.summary.warnings}`));
    console.log(chalk.blue(`    Info:     ${result.summary.infos}`));
    console.log();
    // SEO Section
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log(chalk.cyan.bold('  SEO ANALYSIS'));
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log();
    if (result.seo) {
        // Meta tags
        console.log(chalk.white.bold('  Meta Tags:'));
        if (result.seo.meta.title.value) {
            const titleStatus = result.seo.meta.title.isOptimal ? chalk.green('[ok]') : chalk.yellow('[!]');
            console.log(`    ${titleStatus} Title: "${result.seo.meta.title.value}" (${result.seo.meta.title.length} chars)`);
        }
        else {
            console.log(chalk.red(`    [x] Title: Missing`));
        }
        if (result.seo.meta.description.value) {
            const descStatus = result.seo.meta.description.isOptimal ? chalk.green('[ok]') : chalk.yellow('[!]');
            console.log(`    ${descStatus} Description: ${result.seo.meta.description.length} chars`);
        }
        else {
            console.log(chalk.yellow(`    [!] Description: Missing`));
        }
        console.log();
        // Headings
        console.log(chalk.white.bold('  Headings:'));
        console.log(`    H1 count: ${result.seo.headings.h1Count}`);
        console.log(`    Proper hierarchy: ${result.seo.headings.hasProperHierarchy ? chalk.green('Yes') : chalk.yellow('No')}`);
        console.log();
        // Images
        console.log(chalk.white.bold('  Images:'));
        console.log(`    Total: ${result.seo.images.total}`);
        console.log(`    Alt coverage: ${result.seo.images.altCoverage}%`);
        console.log();
        // SEO Findings
        console.log(chalk.white.bold('  Findings:'));
        displayFindings(result.seo.findings);
        console.log();
    }
    else {
        console.log(chalk.red('  SEO analysis failed'));
        console.log();
    }
    // Performance Section
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log(chalk.cyan.bold('  PERFORMANCE ANALYSIS'));
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log();
    if (result.performance) {
        // Scores
        console.log(chalk.white.bold('  Lighthouse Scores:'));
        const scoreColor = (score) => {
            if (score >= 90)
                return chalk.green;
            if (score >= 50)
                return chalk.yellow;
            return chalk.red;
        };
        console.log(`    Performance:    ${scoreColor(result.performance.scores.performance)(result.performance.scores.performance)}/100`);
        console.log(`    SEO:            ${scoreColor(result.performance.scores.seo)(result.performance.scores.seo)}/100`);
        console.log(`    Accessibility:  ${scoreColor(result.performance.scores.accessibility)(result.performance.scores.accessibility)}/100`);
        console.log(`    Best Practices: ${scoreColor(result.performance.scores.bestPractices)(result.performance.scores.bestPractices)}/100`);
        console.log();
        // Core Web Vitals
        console.log(chalk.white.bold('  Core Web Vitals:'));
        if (result.performance.coreWebVitals.lcp !== null) {
            const lcpStatus = result.performance.coreWebVitals.lcp < 2500 ? chalk.green : result.performance.coreWebVitals.lcp < 4000 ? chalk.yellow : chalk.red;
            console.log(`    LCP: ${lcpStatus(Math.round(result.performance.coreWebVitals.lcp) + 'ms')} (target: < 2500ms)`);
        }
        if (result.performance.coreWebVitals.cls !== null) {
            const clsStatus = result.performance.coreWebVitals.cls < 0.1 ? chalk.green : result.performance.coreWebVitals.cls < 0.25 ? chalk.yellow : chalk.red;
            console.log(`    CLS: ${clsStatus(result.performance.coreWebVitals.cls.toFixed(3))} (target: < 0.1)`);
        }
        if (result.performance.coreWebVitals.tbt !== null) {
            const tbtStatus = result.performance.coreWebVitals.tbt < 200 ? chalk.green : result.performance.coreWebVitals.tbt < 600 ? chalk.yellow : chalk.red;
            console.log(`    TBT: ${tbtStatus(Math.round(result.performance.coreWebVitals.tbt) + 'ms')} (target: < 200ms)`);
        }
        console.log();
        // Performance Findings
        console.log(chalk.white.bold('  Findings:'));
        displayFindings(result.performance.findings);
        console.log();
    }
    else {
        console.log(chalk.yellow('  Performance analysis unavailable (Lighthouse may have failed)'));
        console.log();
    }
    // Security Section
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log(chalk.cyan.bold('  SECURITY ANALYSIS'));
    console.log(chalk.cyan.bold('-'.repeat(60)));
    console.log();
    if (result.security) {
        // SSL
        console.log(chalk.white.bold('  SSL Certificate:'));
        if (result.security.ssl.valid) {
            console.log(chalk.green(`    [ok] Valid certificate`));
            console.log(`    Days remaining: ${result.security.ssl.daysRemaining}`);
        }
        else {
            console.log(chalk.red(`    [x] Invalid or missing certificate`));
        }
        console.log();
        // HTTPS
        console.log(chalk.white.bold('  HTTPS:'));
        console.log(`    Enforced: ${result.security.https.enforced ? chalk.green('Yes') : chalk.red('No')}`);
        console.log();
        // Security Headers
        console.log(chalk.white.bold('  Security Headers:'));
        console.log(`    Present: ${Object.keys(result.security.headers.present).length}`);
        console.log(`    Missing: ${result.security.headers.missing.length}`);
        if (result.security.headers.missing.length > 0) {
            console.log(chalk.yellow(`      ${result.security.headers.missing.join(', ')}`));
        }
        console.log();
        // Cookies
        console.log(chalk.white.bold('  Cookies:'));
        console.log(`    Total: ${result.security.cookies.total}`);
        console.log(`    Secure: ${result.security.cookies.secure}`);
        console.log(`    HttpOnly: ${result.security.cookies.httpOnly}`);
        if (result.security.cookies.insecure.length > 0) {
            console.log(chalk.yellow(`    Insecure cookies: ${result.security.cookies.insecure.length}`));
        }
        console.log();
        // Security Findings
        console.log(chalk.white.bold('  Findings:'));
        displayFindings(result.security.findings);
        console.log();
    }
    // Mobile Section
    displaySection('Mobile Optimization', result.mobile);
    // UX Section
    displaySection('User Experience', result.ux);
    // Content Section
    displaySection('Content Architecture', result.content);
    // Best Practices Section
    displaySection('Best Practices', result.bestPractices);
    // Responsiveness Section
    displaySection('Responsiveness', result.responsiveness);
    // Crawlability Section
    displaySection('Crawlability', result.crawlability);
    console.log(chalk.cyan.bold('='.repeat(60)));
    console.log();
}
const program = new Command();
program
    .name('website-analyser')
    .description('Analyze website accessibility, SEO, and performance')
    .version('1.0.0')
    .argument('<url>', 'URL to analyze', validateUrlArg)
    .option('-d, --depth <type>', 'scan depth (quick/deep)', 'quick')
    .option('-o, --output <dir>', 'output directory for reports', './reports')
    .action(async (url, options) => {
    const spinner = createSpinner('Initializing browser...');
    let session;
    try {
        // Validate and create output directory
        await ensureDirectory(options.output);
        spinner.text = 'Output directory ready';
        // Launch browser
        session = await createBrowserSession();
        spinner.text = `Fetching ${url}...`;
        // Fetch page content
        const fetchResult = await fetchPageContent(session.page, url);
        spinner.text = 'Running analysis...';
        // Run full analysis
        const analysisResult = await runAnalysis({
            browser: session.browser,
            page: session.page,
            url,
            html: fetchResult.html,
            responseHeaders: fetchResult.responseHeaders,
            cookies: fetchResult.cookies,
            requests: fetchResult.requests,
        });
        spinner.succeed(`Analysis complete: ${fetchResult.title || '(no title)'}`);
        // Display results
        displayResults(analysisResult);
    }
    catch (error) {
        spinner.fail('Scan failed');
        if (error instanceof Error) {
            logError(error.message);
        }
        process.exit(1);
    }
    finally {
        if (session) {
            await closeBrowserSession(session);
        }
    }
});
program.parse();
//# sourceMappingURL=index.js.map