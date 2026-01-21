/**
 * JSON report exporter for CI/CD integration.
 * Implements RPT-05: Export JSON results for programmatic access.
 *
 * Output format follows Lighthouse CI patterns for familiarity.
 */

import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GradedAnalysisResult, LetterGrade, CategoryGrade } from '../types/grades.js';
import type { Finding, Recommendation } from '../types/findings.js';
import { generateReportFilename } from './html-generator.js';

/**
 * JSON report structure for CI/CD and programmatic access.
 */
export interface JsonReport {
  /** Report format version */
  version: string;
  /** URL that was analyzed */
  url: string;
  /** ISO timestamp of analysis */
  analyzedAt: string;
  /** Summary section with high-level metrics */
  summary: {
    overallGrade: LetterGrade;
    overallScore: number;
    categories: Record<string, {
      grade: LetterGrade;
      score: number;
      findingCount: number;
    }>;
    totalFindings: number;
    errors: number;
    warnings: number;
    infos: number;
  };
  /** All grades by category */
  grades: {
    overall: { grade: LetterGrade; score: number };
    [category: string]: { grade: LetterGrade; score: number };
  };
  /** All findings from all categories */
  findings: Finding[];
  /** All recommendations from all categories */
  recommendations: Recommendation[];
}

/**
 * Category keys for iteration.
 */
const CATEGORY_KEYS = [
  'seo',
  'performance',
  'security',
  'mobile',
  'ux',
  'content',
  'bestPractices',
  'responsiveness',
  'crawlability',
] as const;

/**
 * Collect all findings from graded result.
 */
function collectAllFindings(result: GradedAnalysisResult): Finding[] {
  const findings: Finding[] = [];

  for (const key of CATEGORY_KEYS) {
    const categoryResult = result[key as keyof GradedAnalysisResult];
    if (categoryResult && typeof categoryResult === 'object' && 'findings' in categoryResult) {
      findings.push(...(categoryResult.findings as Finding[]));
    }
  }

  return findings;
}

/**
 * Collect all recommendations from graded result.
 */
function collectAllRecommendations(result: GradedAnalysisResult): Recommendation[] {
  const recommendations: Recommendation[] = [];

  for (const key of CATEGORY_KEYS) {
    const categoryResult = result[key as keyof GradedAnalysisResult];
    if (categoryResult && typeof categoryResult === 'object' && 'recommendations' in categoryResult) {
      recommendations.push(...(categoryResult.recommendations as Recommendation[]));
    }
  }

  return recommendations;
}

/**
 * Generate JSON report object.
 * Creates a clean object without circular references (safe for JSON.stringify).
 *
 * @param result - Graded analysis result
 * @returns JsonReport object ready for serialization
 */
export function generateJsonReport(result: GradedAnalysisResult): JsonReport {
  // Build category summary
  const categories: Record<string, { grade: LetterGrade; score: number; findingCount: number }> = {};
  const grades: JsonReport['grades'] = {
    overall: {
      grade: result.grades.overall.grade,
      score: result.grades.overall.score,
    },
  };

  for (const key of CATEGORY_KEYS) {
    const grade = result.grades[key as keyof typeof result.grades] as CategoryGrade;
    categories[key] = {
      grade: grade.grade,
      score: grade.score,
      findingCount: grade.findingCount,
    };
    grades[key] = {
      grade: grade.grade,
      score: grade.score,
    };
  }

  return {
    version: '1.0.0',
    url: result.url,
    analyzedAt: result.analyzedAt.toISOString(),
    summary: {
      overallGrade: result.grades.overall.grade,
      overallScore: result.grades.overall.score,
      categories,
      totalFindings: result.summary.totalFindings,
      errors: result.summary.errors,
      warnings: result.summary.warnings,
      infos: result.summary.infos,
    },
    grades,
    findings: collectAllFindings(result),
    recommendations: collectAllRecommendations(result),
  };
}

/**
 * Save JSON report to file.
 *
 * @param result - Graded analysis result
 * @param outputDir - Output directory path
 * @returns Full path to saved JSON file
 */
export async function saveJsonReport(
  result: GradedAnalysisResult,
  outputDir: string
): Promise<string> {
  const report = generateJsonReport(result);
  const filename = generateReportFilename(result.url, 'json');
  const filePath = join(outputDir, filename);

  await writeFile(filePath, JSON.stringify(report, null, 2), 'utf-8');

  return filePath;
}
