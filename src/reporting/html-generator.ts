/**
 * HTML report generation and file operations.
 * Implements RPT-01: Generate HTML report to output folder.
 */

import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GradedAnalysisResult } from '../types/grades.js';
import type { BrandingConfig } from '../types/config.js';
import { generateReportTemplate } from './templates/report.js';

/**
 * Generate report filename with hostname and timestamp.
 * Ensures unique filenames to prevent overwriting.
 *
 * @param url - URL that was analyzed
 * @param extension - File extension (default: 'html')
 * @returns Unique filename
 */
export function generateReportFilename(url: string, extension = 'html'): string {
  const hostname = new URL(url).hostname.replace(/\./g, '-');
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')
    .slice(0, 19);
  return `report-${hostname}-${timestamp}.${extension}`;
}

/**
 * Generate HTML report content.
 *
 * @param result - Graded analysis result
 * @param branding - Branding configuration
 * @returns Complete HTML document string
 */
export function generateReportHtml(
  result: GradedAnalysisResult,
  branding: BrandingConfig
): string {
  return generateReportTemplate(result, branding);
}

/**
 * Save HTML report to file.
 *
 * @param result - Graded analysis result
 * @param branding - Branding configuration
 * @param outputDir - Output directory path
 * @returns Full path to saved report file
 */
export async function saveHtmlReport(
  result: GradedAnalysisResult,
  branding: BrandingConfig,
  outputDir: string
): Promise<string> {
  const html = generateReportHtml(result, branding);
  const filename = generateReportFilename(result.url);
  const filePath = join(outputDir, filename);

  await writeFile(filePath, html, 'utf-8');

  return filePath;
}
