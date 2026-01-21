import type { Page } from 'puppeteer';
import type { FetchResult } from './types.js';

export async function fetchPageContent(
  page: Page,
  url: string,
  timeout = 30000
): Promise<FetchResult> {
  const response = await page.goto(url, {
    waitUntil: 'networkidle2', // CRITICAL: Use networkidle2, not networkidle0 (sites with analytics never reach 0)
    timeout,
  });

  if (!response) {
    throw new Error(`Navigation to ${url} returned null response`);
  }

  const status = response.status();
  const html = await page.content(); // Get fully rendered HTML (after JS execution)
  const title = await page.title();

  return { url, html, title, status };
}
