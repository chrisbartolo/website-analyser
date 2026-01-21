import type { Page, HTTPResponse, HTTPRequest, Cookie } from 'puppeteer';
import type { FetchResult } from './types.js';

export async function fetchPageContent(
  page: Page,
  url: string,
  timeout = 30000
): Promise<FetchResult> {
  // Collect network requests for mixed content analysis
  const requests: { url: string; type: string }[] = [];
  let responseHeaders: Record<string, string> = {};

  // Set up request listener before navigation
  const requestHandler = (request: HTTPRequest): void => {
    requests.push({
      url: request.url(),
      type: request.resourceType(),
    });
  };

  // Set up response listener to capture main document headers
  let mainResponseCaptured = false;
  const responseHandler = (response: HTTPResponse): void => {
    // Capture headers from the main document response (first navigation response)
    if (!mainResponseCaptured && response.url() === url) {
      mainResponseCaptured = true;
      responseHeaders = response.headers();
    }
  };

  page.on('request', requestHandler);
  page.on('response', responseHandler);

  try {
    const response = await page.goto(url, {
      waitUntil: 'networkidle2', // CRITICAL: Use networkidle2, not networkidle0 (sites with analytics never reach 0)
      timeout,
    });

    if (!response) {
      throw new Error(`Navigation to ${url} returned null response`);
    }

    // Capture headers from main response if not already captured via event
    if (!mainResponseCaptured) {
      responseHeaders = response.headers();
    }

    const status = response.status();
    const html = await page.content(); // Get fully rendered HTML (after JS execution)
    const title = await page.title();

    // Get cookies from the page
    const cookies: Cookie[] = await page.cookies();

    return { url, html, title, status, responseHeaders, cookies, requests };
  } finally {
    // Clean up event listeners
    page.off('request', requestHandler);
    page.off('response', responseHandler);
  }
}
