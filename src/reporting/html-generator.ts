/**
 * HTML report generation and file operations.
 * Implements RPT-01: Generate HTML report to output folder.
 */

import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GradedAnalysisResult } from '../types/grades.js';
import type { BrandingConfig } from '../types/config.js';
import { generateReportTemplate } from './templates/report.js';
import { generateAIInsights, generateFallbackInsights, type AIInsights } from './ai-insights.js';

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
 * Generate HTML report content with optional AI insights.
 *
 * @param result - Graded analysis result
 * @param branding - Branding configuration
 * @param aiInsights - Optional pre-generated AI insights
 * @returns Complete HTML document string
 */
export function generateReportHtml(
  result: GradedAnalysisResult,
  branding: BrandingConfig,
  aiInsights?: AIInsights | null
): string {
  return generateReportTemplate(result, branding, aiInsights);
}

/**
 * Generate AI-powered insights for the report.
 * Falls back to template-based insights if AI is unavailable.
 *
 * @param result - Graded analysis result
 * @param branding - Branding configuration
 * @returns AI insights (either from Claude or fallback)
 */
export async function generateInsights(
  result: GradedAnalysisResult,
  branding: BrandingConfig
): Promise<AIInsights> {
  // Try AI-powered insights first
  const aiInsights = await generateAIInsights(result, branding);

  if (aiInsights) {
    return aiInsights;
  }

  // Fall back to template-based insights
  return generateFallbackInsights(result, branding);
}

/**
 * Save HTML report to file with AI-powered content.
 *
 * @param result - Graded analysis result
 * @param branding - Branding configuration
 * @param outputDir - Output directory path
 * @param useAI - Whether to generate AI insights (default: true)
 * @returns Full path to saved report file
 */
export async function saveHtmlReport(
  result: GradedAnalysisResult,
  branding: BrandingConfig,
  outputDir: string,
  useAI = true
): Promise<string> {
  // Generate AI insights if enabled
  let aiInsights: AIInsights | null = null;
  if (useAI) {
    aiInsights = await generateInsights(result, branding);
  }

  const html = generateReportHtml(result, branding, aiInsights);
  const filename = generateReportFilename(result.url);
  const filePath = join(outputDir, filename);

  await writeFile(filePath, html, 'utf-8');

  return filePath;
}
