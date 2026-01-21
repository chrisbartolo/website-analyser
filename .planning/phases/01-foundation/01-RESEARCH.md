# Phase 1: Foundation - Research

**Researched:** 2026-01-21
**Domain:** TypeScript CLI with Puppeteer headless browser automation
**Confidence:** HIGH

## Summary

This research covers building a TypeScript CLI tool that uses Puppeteer for headless browser automation. The foundation phase requires setting up a Node.js project with proper TypeScript configuration (ESM mode), Commander.js for CLI argument parsing, Puppeteer for browser automation, and ora for progress indication.

Key findings: (1) Modern Node.js TypeScript projects should use ESM with `"type": "module"` and `moduleResolution: "NodeNext"`; (2) ora 6+ and chalk 5+ are ESM-only packages, which works well with our ESM setup; (3) Puppeteer memory management requires disciplined cleanup with browser contexts and proper resource disposal; (4) URL validation should use the native `URL` constructor which throws on invalid URLs.

**Primary recommendation:** Use a pure ESM TypeScript setup with NodeNext module resolution, Commander.js for CLI parsing with custom URL validation, Puppeteer with incognito browser contexts for isolation, and ora for spinner-based progress indication.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.9.3 | Type safety and transpilation | Industry standard, excellent Node.js support |
| Puppeteer | 24.35.0 | Headless browser automation | Official Chrome DevTools Protocol library, actively maintained by Google |
| Commander | 14.0.2 | CLI argument parsing | Most popular Node.js CLI framework, 37M+ weekly downloads |
| ora | 9.1.0 | Terminal spinner/progress | De facto standard for CLI spinners, simple API |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| chalk | 5.6.2 | Terminal string styling | Colored output for errors/success messages |
| Cheerio | 1.1.2 | HTML parsing (future phases) | When parsing extracted HTML for analysis |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Commander | yargs | yargs has more features but Commander is simpler, has better TypeScript support |
| Commander | oclif | oclif is heavier, better for complex multi-command CLIs |
| ora | cli-progress | cli-progress for progress bars with percentages; ora for spinners |
| Puppeteer | Playwright | Playwright supports multiple browsers; Puppeteer is Chrome-focused, simpler |

**Installation:**
```bash
npm install puppeteer commander ora chalk
npm install -D typescript @types/node tsx
```

## Architecture Patterns

### Recommended Project Structure
```
website-analyser/
├── src/
│   ├── cli/
│   │   ├── index.ts          # CLI entry point, Commander setup
│   │   ├── commands/         # Command handlers (future: scan, report)
│   │   └── validators.ts     # URL validation, argument validation
│   ├── browser/
│   │   ├── launcher.ts       # Browser lifecycle management
│   │   ├── page-fetcher.ts   # Page content extraction
│   │   └── types.ts          # Browser-related types
│   ├── utils/
│   │   ├── logger.ts         # Console output with ora/chalk
│   │   └── fs.ts             # File system utilities
│   └── types/
│       └── index.ts          # Shared type definitions
├── bin/
│   └── website-analyser.js   # Shebang entry point
├── dist/                     # Compiled output
├── package.json
├── tsconfig.json
└── README.md
```

### Pattern 1: ESM TypeScript Configuration
**What:** Modern TypeScript setup with ESM modules for Node.js
**When to use:** All new Node.js CLI projects
**Example:**
```json
// tsconfig.json
// Source: https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

```json
// package.json (relevant fields)
{
  "type": "module",
  "bin": {
    "website-analyser": "./dist/cli/index.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsx src/cli/index.ts",
    "start": "node dist/cli/index.js"
  },
  "engines": {
    "node": ">=18"
  }
}
```

### Pattern 2: Commander CLI Setup with Custom Validation
**What:** Commander.js configuration with URL validation and options
**When to use:** CLI entry point setup
**Example:**
```typescript
// src/cli/index.ts
// Source: https://github.com/tj/commander.js
import { Command } from 'commander';
import { validateUrl } from './validators.js';

const program = new Command();

program
  .name('website-analyser')
  .description('Analyze website accessibility, SEO, and performance')
  .version('1.0.0')
  .argument('<url>', 'URL to analyze', validateUrl)
  .option('-d, --depth <type>', 'scan depth', 'quick')
  .option('-o, --output <dir>', 'output directory', './reports')
  .action(async (url, options) => {
    // url is validated, options.depth and options.output available
  });

program.parse();
```

### Pattern 3: URL Validation Function
**What:** Custom argument processor for URL validation
**When to use:** Validating URL arguments in Commander
**Example:**
```typescript
// src/cli/validators.ts
// Source: Native URL API - https://developer.mozilla.org/en-US/docs/Web/API/URL
export function validateUrl(value: string): string {
  try {
    const url = new URL(value);
    // Only allow http/https protocols
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error(`Invalid protocol: ${url.protocol}. Use http or https.`);
    }
    return url.href; // Return normalized URL
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Invalid URL: "${value}". Please provide a valid URL (e.g., https://example.com)`);
    }
    throw error;
  }
}
```

### Pattern 4: Puppeteer Browser Lifecycle Management
**What:** Safe browser launching with cleanup guarantees
**When to use:** Any Puppeteer browser usage
**Example:**
```typescript
// src/browser/launcher.ts
// Source: https://pptr.dev/guides/browser-management
import puppeteer, { Browser, BrowserContext, Page } from 'puppeteer';

export interface BrowserSession {
  browser: Browser;
  context: BrowserContext;
  page: Page;
}

export async function createBrowserSession(): Promise<BrowserSession> {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-setuid-sandbox',
      '--no-sandbox',
    ],
  });

  // Use incognito context for isolation
  const context = await browser.createBrowserContext();
  const page = await context.newPage();

  return { browser, context, page };
}

export async function closeBrowserSession(session: BrowserSession): Promise<void> {
  try {
    await session.page.close();
    await session.context.close();
    await session.browser.close();
  } catch (error) {
    // Force kill if graceful close fails
    session.browser.process()?.kill('SIGKILL');
  }
}
```

### Pattern 5: Page Content Fetching with Proper Waiting
**What:** Fetching fully rendered page content
**When to use:** Extracting HTML from dynamic pages
**Example:**
```typescript
// src/browser/page-fetcher.ts
// Source: https://pptr.dev/api/puppeteer.page.goto
import { Page } from 'puppeteer';

export interface FetchResult {
  url: string;
  html: string;
  title: string;
  status: number;
}

export async function fetchPageContent(
  page: Page,
  url: string,
  timeout = 30000
): Promise<FetchResult> {
  const response = await page.goto(url, {
    waitUntil: 'networkidle2', // Wait for network to be idle (<=2 connections for 500ms)
    timeout,
  });

  if (!response) {
    throw new Error(`Navigation to ${url} returned null response`);
  }

  const status = response.status();
  const html = await page.content(); // Get fully rendered HTML including DOCTYPE
  const title = await page.title();

  return { url, html, title, status };
}
```

### Pattern 6: Progress Indication with ora
**What:** Spinner-based progress feedback
**When to use:** Long-running operations in CLI
**Example:**
```typescript
// src/utils/logger.ts
// Source: https://github.com/sindresorhus/ora
import ora, { Ora } from 'ora';
import chalk from 'chalk';

export function createSpinner(text: string): Ora {
  return ora({
    text,
    color: 'cyan',
  }).start();
}

export function logError(message: string): void {
  console.error(chalk.red(`Error: ${message}`));
}

export function logSuccess(message: string): void {
  console.log(chalk.green(message));
}
```

### Anti-Patterns to Avoid
- **Not closing browser/pages:** Always use try/finally to ensure cleanup
- **Using networkidle0 universally:** Use networkidle2 for sites with persistent connections (analytics, WebSockets)
- **Awaiting without timeout:** Always set timeouts to prevent indefinite hangs
- **Global browser instance:** Use incognito contexts for isolation between operations
- **require() with ESM packages:** ora 6+ and chalk 5+ are ESM-only; project must use ESM

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| URL validation | Regex patterns | Native `URL` constructor | Handles edge cases, IDN, encoding |
| CLI argument parsing | Manual process.argv parsing | Commander.js | Handles flags, validation, help generation |
| Terminal spinners | Custom console updates | ora | Handles TTY detection, colors, cleanup |
| Browser automation | Custom CDP client | Puppeteer | Abstracts protocol complexity, maintained |
| Colored terminal output | ANSI escape codes | chalk | Cross-platform, TTY-aware |

**Key insight:** CLI infrastructure and browser automation have many edge cases (TTY detection, signal handling, browser cleanup) that are not obvious until you encounter them in production.

## Common Pitfalls

### Pitfall 1: Memory Leaks from Unclosed Browser Resources
**What goes wrong:** Browser instances, pages, or contexts remain open, consuming memory
**Why it happens:** Errors thrown before cleanup code runs; forgetting to close resources
**How to avoid:**
- Always use try/finally blocks around browser operations
- Use incognito browser contexts (easier to clean up than default context)
- Implement graceful shutdown handlers for SIGINT/SIGTERM
**Warning signs:** Increasing memory usage over time, zombie Chrome processes

### Pitfall 2: Awaiting Promises Without Timeouts
**What goes wrong:** Script hangs indefinitely on network issues or slow pages
**Why it happens:** Default Puppeteer timeouts are 30 seconds; some operations have no default timeout
**How to avoid:**
- Set explicit timeouts on all navigation: `page.goto(url, { timeout: 30000 })`
- Use `page.setDefaultTimeout(30000)` as a fallback
- Implement operation-level timeouts with Promise.race
**Warning signs:** Script appears frozen, no error output

### Pitfall 3: Using networkidle0 on Sites with Persistent Connections
**What goes wrong:** Navigation never completes; timeout errors
**Why it happens:** Sites with analytics, WebSockets, or polling never reach zero connections
**How to avoid:**
- Use `networkidle2` as default (allows up to 2 persistent connections)
- Only use `networkidle0` when you know the site closes all connections
**Warning signs:** Timeout errors on specific sites that load fine visually

### Pitfall 4: ESM Import Errors with Pure ESM Packages
**What goes wrong:** `ERR_REQUIRE_ESM` errors when importing ora, chalk
**Why it happens:** Package is ESM-only but project uses CommonJS
**How to avoid:**
- Set `"type": "module"` in package.json
- Use `moduleResolution: "NodeNext"` in tsconfig.json
- Use `.js` extension in imports (TypeScript will resolve to .ts files)
**Warning signs:** Error mentions "require() of ES Module not supported"

### Pitfall 5: Invalid URL Not Caught Early
**What goes wrong:** Browser attempts to navigate to invalid URL, cryptic error
**Why it happens:** URL validation happens too late or not at all
**How to avoid:**
- Validate URL as first step in CLI action handler
- Use Commander's argument processor for validation
- Provide clear, user-friendly error messages
**Warning signs:** Puppeteer throws protocol errors about navigation

### Pitfall 6: Forgetting to Await Puppeteer Promises
**What goes wrong:** Race conditions, "Target closed" errors, unpredictable behavior
**Why it happens:** Puppeteer methods return promises; easy to forget await
**How to avoid:**
- Enable TypeScript strict mode
- Use ESLint rules for floating promises (`@typescript-eslint/no-floating-promises`)
- Review all Puppeteer calls for await
**Warning signs:** "Protocol error (Page.navigate): Target closed", "Execution context was destroyed"

## Code Examples

Verified patterns from official sources:

### Complete CLI Entry Point
```typescript
#!/usr/bin/env node
// src/cli/index.ts

import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import { validateUrl } from './validators.js';
import { createBrowserSession, closeBrowserSession } from '../browser/launcher.js';
import { fetchPageContent } from '../browser/page-fetcher.js';
import { ensureDirectory } from '../utils/fs.js';

const program = new Command();

program
  .name('website-analyser')
  .description('Analyze website accessibility, SEO, and performance')
  .version('1.0.0')
  .argument('<url>', 'URL to analyze', validateUrl)
  .option('-d, --depth <type>', 'scan depth (quick/deep)', 'quick')
  .option('-o, --output <dir>', 'output directory for reports', './reports')
  .action(async (url: string, options: { depth: string; output: string }) => {
    const spinner = ora('Initializing browser...').start();

    let session;
    try {
      // Validate and create output directory
      await ensureDirectory(options.output);

      // Launch browser
      session = await createBrowserSession();
      spinner.text = `Fetching ${url}...`;

      // Fetch page content
      const result = await fetchPageContent(session.page, url);

      spinner.succeed(`Successfully fetched: ${result.title}`);
      console.log(chalk.gray(`  Status: ${result.status}`));
      console.log(chalk.gray(`  HTML length: ${result.html.length} characters`));
      console.log(chalk.gray(`  Output: ${options.output}`));

    } catch (error) {
      spinner.fail('Scan failed');
      if (error instanceof Error) {
        console.error(chalk.red(`Error: ${error.message}`));
      }
      process.exit(1);
    } finally {
      if (session) {
        await closeBrowserSession(session);
      }
    }
  });

program.parse();
```

### Output Directory Validation
```typescript
// src/utils/fs.ts
import { mkdir, access } from 'node:fs/promises';
import { constants } from 'node:fs';

export async function ensureDirectory(dirPath: string): Promise<void> {
  try {
    await access(dirPath, constants.W_OK);
  } catch {
    await mkdir(dirPath, { recursive: true });
  }
}
```

### Shebang Entry Point (for bin)
```javascript
#!/usr/bin/env node
// bin/website-analyser.js
import '../dist/cli/index.js';
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| CommonJS (`require`) | ESM (`import`) | Node.js 14+ (2020), mainstream 2023+ | ora/chalk 5+ are ESM-only |
| `moduleResolution: "node"` | `moduleResolution: "NodeNext"` | TypeScript 4.7 (2022) | Required for ESM + Node.js |
| `headless: true` (old mode) | `headless: true` (new headless) | Puppeteer 22+ (2024) | New headless is default, more efficient |
| ts-node for development | tsx | 2023+ | tsx is faster, simpler ESM support |

**Deprecated/outdated:**
- **ora 5.x / chalk 4.x:** Use latest ESM-only versions with proper ESM setup
- **`headless: 'new'`:** Now just `headless: true` uses new headless mode
- **`moduleResolution: "node"`:** Use `NodeNext` for modern Node.js ESM projects

## Open Questions

Things that couldn't be fully resolved:

1. **Optimal timeout values for different site types**
   - What we know: 30 seconds is Puppeteer default
   - What's unclear: Best timeout for slow-loading sites vs. quick-failing on errors
   - Recommendation: Start with 30s, make configurable via CLI flag in future phases

2. **puppeteer vs puppeteer-core**
   - What we know: puppeteer bundles Chromium, puppeteer-core requires separate browser
   - What's unclear: Whether bundled Chromium size is acceptable for CLI distribution
   - Recommendation: Use puppeteer (with bundled browser) for reliability; consider puppeteer-core for smaller package size in future

## Sources

### Primary (HIGH confidence)
- [Puppeteer Official Documentation](https://pptr.dev/) - Browser management, page interactions, API reference
- [Commander.js GitHub](https://github.com/tj/commander.js) - CLI framework documentation
- [ora GitHub](https://github.com/sindresorhus/ora) - Spinner library documentation
- [TypeScript Handbook - Module Resolution](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html) - ESM configuration

### Secondary (MEDIUM confidence)
- [BrowserStack Guide: Puppeteer waitUntil](https://www.browserstack.com/guide/puppeteer-waituntil) - networkidle0 vs networkidle2 comparison
- [LogRocket Blog: TypeScript CLI with Commander](https://blog.logrocket.com/building-typescript-cli-node-js-commander/) - CLI patterns
- [Pure ESM Package Guide](https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c) - ESM migration guidance

### Tertiary (LOW confidence)
- [DEV Community: Modern Node.js + TypeScript Setup](https://dev.to/woovi/a-modern-nodejs-typescript-setup-for-2025-nlk) - Project structure patterns
- [Medium: Puppeteer Memory Leak Journey](https://medium.com/@matveev.dina/the-hidden-cost-of-headless-browsers-a-puppeteer-memory-leak-journey-027e41291367) - Memory management insights

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Versions verified via npm registry, libraries are well-documented
- Architecture: HIGH - Patterns derived from official documentation and established projects
- Pitfalls: HIGH - Documented in official sources and widely reported by community

**Research date:** 2026-01-21
**Valid until:** 2026-02-21 (30 days - stable ecosystem)
