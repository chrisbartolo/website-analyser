import type { Browser, BrowserContext, Page } from 'puppeteer';

export interface BrowserSession {
  browser: Browser;
  context: BrowserContext;
  page: Page;
}

export interface FetchResult {
  url: string;
  html: string;
  title: string;
  status: number;
}
