#!/usr/bin/env node

import { Command, InvalidArgumentError } from 'commander';
import { validateUrl } from './validators.js';
import { createBrowserSession, closeBrowserSession } from '../browser/launcher.js';
import { fetchPageContent } from '../browser/page-fetcher.js';
import { createSpinner, logError, logInfo } from '../utils/logger.js';
import { ensureDirectory } from '../utils/fs.js';
import type { BrowserSession } from '../browser/types.js';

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

const program = new Command();

program
  .name('website-analyser')
  .description('Analyze website accessibility, SEO, and performance')
  .version('1.0.0')
  .argument('<url>', 'URL to analyze', validateUrlArg)
  .option('-d, --depth <type>', 'scan depth (quick/deep)', 'quick')
  .option('-o, --output <dir>', 'output directory for reports', './reports')
  .action(async (url: string, options: { depth: string; output: string }) => {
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
      const result = await fetchPageContent(session.page, url);

      spinner.succeed(`Successfully fetched: ${result.title || '(no title)'}`);
      logInfo(`  URL: ${result.url}`);
      logInfo(`  Status: ${result.status}`);
      logInfo(`  HTML length: ${result.html.length} characters`);
      logInfo(`  Scan depth: ${options.depth}`);
      logInfo(`  Output directory: ${options.output}`);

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
