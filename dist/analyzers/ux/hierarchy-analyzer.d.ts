/**
 * Page hierarchy analyzer for user experience.
 * Implements UX-04: Analyze page hierarchy (semantic landmarks).
 *
 * Detects presence of HTML5 semantic elements:
 * - <header> - Page or section header
 * - <main> - Main content area (should be unique)
 * - <footer> - Page or section footer
 * - <nav> - Navigation sections
 * - <aside> - Sidebar or tangential content
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
import type { HierarchyData } from '../../types/analysis.js';
export interface HierarchyResult {
    hierarchy: HierarchyData;
    findings: Finding[];
    recommendations: Recommendation[];
}
/**
 * Analyze page hierarchy using semantic HTML5 landmarks.
 *
 * @param $ - Cheerio instance with loaded HTML
 * @returns Page hierarchy analysis result
 */
export declare function analyzePageHierarchy($: CheerioAPI): HierarchyResult;
//# sourceMappingURL=hierarchy-analyzer.d.ts.map