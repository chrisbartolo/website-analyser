/**
 * HTML parsing utility using Cheerio.
 * Provides a consistent interface for loading and querying HTML documents.
 */
import * as cheerio from 'cheerio';
/**
 * Re-export CheerioAPI type for use in analyzers.
 */
export type CheerioAPI = cheerio.CheerioAPI;
/**
 * Load HTML string into a Cheerio instance for querying.
 * @param html - Raw HTML string to parse
 * @returns Cheerio instance with jQuery-like API for querying the document
 */
export declare function loadHtml(html: string): CheerioAPI;
//# sourceMappingURL=cheerio-loader.d.ts.map