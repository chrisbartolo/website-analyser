import puppeteer from 'puppeteer';
export async function createBrowserSession() {
    const browser = await puppeteer.launch({
        headless: true,
        args: [
            '--disable-gpu',
            '--disable-dev-shm-usage',
            '--disable-setuid-sandbox',
            '--no-sandbox',
        ],
    });
    // Use incognito context for isolation (CRITICAL - prevents memory leaks)
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    // Set reasonable timeout
    page.setDefaultTimeout(30000);
    return { browser, context, page };
}
export async function closeBrowserSession(session) {
    try {
        await session.page.close();
        await session.context.close();
        await session.browser.close();
    }
    catch {
        // Force kill if graceful close fails
        session.browser.process()?.kill('SIGKILL');
    }
}
//# sourceMappingURL=launcher.js.map