#!/usr/bin/env node

import 'dotenv/config';
import { Command, InvalidArgumentError, Option } from 'commander';
import chalk from 'chalk';
import { validateUrl } from './validators.js';
import { createBrowserSession, closeBrowserSession } from '../browser/launcher.js';
import { fetchPageContent } from '../browser/page-fetcher.js';
import { createSpinner, logError } from '../utils/logger.js';
import { ensureDirectory } from '../utils/fs.js';
import { runAnalysis, type AnalysisResult } from '../analyzer.js';
import { gradeAnalysisResult } from '../grading/index.js';
import { loadBrandingConfig, saveHtmlReport, saveJsonReport } from '../reporting/index.js';
import type { BrowserSession } from '../browser/types.js';
import type { Finding } from '../types/findings.js';
import type { LetterGrade } from '../types/grades.js';
import type { GradedAnalysisResult } from '../types/grades.js';

// Wrap validateUrl to throw Commander's InvalidArgumentError for clean error output
function validateUrlArg(value: string): string {
  try {
    return validateUrl(value);
  } catch (error) {
    if (error instanceof Error) {
      throw new InvalidArgumentError(error.message);
    }
    throw error;
  }
}

/**
 * Get severity icon and color for a finding.
 */
function getSeverityDisplay(severity: Finding['severity']): { icon: string; color: typeof chalk } {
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
 * Get chalk color for a letter grade.
 */
function getGradeColor(grade: LetterGrade): typeof chalk {
  switch (grade) {
    case 'A':
      return chalk.green;
    case 'B':
      return chalk.greenBright;
    case 'C':
      return chalk.yellow;
    case 'D':
      return chalk.rgb(255, 165, 0); // orange
    case 'F':
      return chalk.red;
  }
}

/**
 * Display findings in a formatted way.
 */
function displayFindings(findings: Finding[]): void {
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
function displaySection(title: string, section: { findings: Finding[] } | null): void {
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
 * Display the analysis results with grades.
 */
function displayResults(result: GradedAnalysisResult): void {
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

  // Grades
  console.log(chalk.cyan.bold('-'.repeat(60)));
  console.log(chalk.cyan.bold('  GRADES'));
  console.log(chalk.cyan.bold('-'.repeat(60)));
  console.log();

  const { overall, ...categoryGrades } = result.grades;
  const overallColor = getGradeColor(overall.grade);
  console.log(`  Overall: ${overallColor(overall.grade)} (${overall.score}%)`);
  console.log();

  const categoryNames: Record<string, string> = {
    seo: 'SEO',
    performance: 'Performance',
    security: 'Security',
    mobile: 'Mobile',
    ux: 'UX',
    content: 'Content',
    bestPractices: 'Best Practices',
    responsiveness: 'Responsiveness',
    crawlability: 'Crawlability',
  };

  for (const [key, grade] of Object.entries(categoryGrades)) {
    const name = categoryNames[key] || key;
    const color = getGradeColor(grade.grade);
    console.log(`  ${name.padEnd(16)} ${color(grade.grade)} (${grade.score}%)`);
  }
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
    } else {
      console.log(chalk.red(`    [x] Title: Missing`));
    }

    if (result.seo.meta.description.value) {
      const descStatus = result.seo.meta.description.isOptimal ? chalk.green('[ok]') : chalk.yellow('[!]');
      console.log(`    ${descStatus} Description: ${result.seo.meta.description.length} chars`);
    } else {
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
  } else {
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
    const scoreColor = (score: number) => {
      if (score >= 90) return chalk.green;
      if (score >= 50) return chalk.yellow;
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
  } else {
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
    } else {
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
  .addOption(
    new Option('-f, --format <type>', 'output format')
      .choices(['html', 'json', 'both'])
      .default('html')
  )
  .action(async (url: string, options: { depth: string; output: string; format: string }) => {
    const spinner = createSpinner('Initializing browser...');

    let session: BrowserSession | undefined;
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

      // Grade the analysis result
      spinner.text = 'Calculating grades...';
      const gradedResult = gradeAnalysisResult(analysisResult);

      // Load branding config
      const branding = await loadBrandingConfig();

      // Generate reports based on format option
      const savedFiles: string[] = [];

      if (options.format === 'html' || options.format === 'both') {
        spinner.text = 'Generating AI-powered insights...';
        const htmlPath = await saveHtmlReport(gradedResult, branding, options.output);
        savedFiles.push(htmlPath);
      }

      if (options.format === 'json' || options.format === 'both') {
        const jsonPath = await saveJsonReport(gradedResult, options.output);
        savedFiles.push(jsonPath);
      }

      spinner.succeed(`Analysis complete: ${fetchResult.title || '(no title)'}`);

      // Display results (pass graded result)
      displayResults(gradedResult);

      // Print saved report paths
      if (savedFiles.length > 0) {
        console.log(chalk.cyan.bold('  REPORTS SAVED'));
        console.log(chalk.cyan.bold('-'.repeat(60)));
        for (const file of savedFiles) {
          console.log(chalk.green(`  ${file}`));
        }
        console.log();
      }

    } catch (error) {
      spinner.fail('Scan failed');
      if (error instanceof Error) {
        logError(error.message);
      }
      process.exit(1);
    } finally {
      if (session) {
        await closeBrowserSession(session);
      }
    }
  });

program.parse();
