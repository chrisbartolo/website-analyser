/**
 * HTML parsing utility using Cheerio.
 * Provides a consistent interface for loading and querying HTML documents.
 */
import * as cheerio from 'cheerio';
/**
 * Load HTML string into a Cheerio instance for querying.
 * @param html - Raw HTML string to parse
 * @returns Cheerio instance with jQuery-like API for querying the document
 */
export function loadHtml(html) {
    return cheerio.load(html);
}
//# sourceMappingURL=cheerio-loader.js.map