import type { Browser, BrowserContext, Page, Cookie } from 'puppeteer';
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
    /** Response headers from the main document */
    responseHeaders: Record<string, string>;
    /** Cookies from the page */
    cookies: Cookie[];
    /** Network requests made by the page */
    requests: {
        url: string;
        type: string;
    }[];
}
//# sourceMappingURL=types.d.ts.map