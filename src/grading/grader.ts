/**
 * Grading module for calculating A-F grades from analysis findings.
 * Implements GRADE-01 (category grades) and GRADE-02 (overall grade).
 */

import type { Finding } from '../types/findings.js';
import type { AnalysisResult } from '../analyzer.js';
import type { LetterGrade, GradeResult, CategoryGrade, GradedAnalysisResult } from '../types/grades.js';
import { SEVERITY_WEIGHTS, CATEGORY_WEIGHTS, scoreToGrade } from './thresholds.js';

/**
 * Calculate score for a category based on findings.
 * Score = 100 - sum(severity deductions), clamped to [0, 100].
 *
 * @param findings - Array of findings for the category
 * @returns Numeric score from 0-100
 */
export function calculateCategoryScore(findings: Finding[]): number {
  const deduction = findings.reduce(
    (sum, finding) => sum + SEVERITY_WEIGHTS[finding.severity],
    0
  );
  return Math.max(0, Math.min(100, 100 - deduction));
}

/**
 * Calculate performance score using Lighthouse score as primary metric.
 * This aligns our grading with industry-standard tools like GTmetrix.
 *
 * The Lighthouse performance score is a weighted average of:
 * - First Contentful Paint (10%)
 * - Speed Index (10%)
 * - Largest Contentful Paint (25%)
 * - Total Blocking Time (30%)
 * - Cumulative Layout Shift (25%)
 *
 * @param lighthouseScore - Lighthouse performance score (0-100)
 * @param findings - Array of findings for additional context
 * @returns Numeric score from 0-100
 */
export function calculatePerformanceScore(
  lighthouseScore: number | null,
  findings: Finding[]
): number {
  // If Lighthouse score is available, use it as the primary metric
  if (lighthouseScore !== null && lighthouseScore >= 0) {
    return Math.round(lighthouseScore);
  }

  // Fall back to findings-based scoring if Lighthouse unavailable
  return calculateCategoryScore(findings);
}

/**
 * Calculate full grade result for a category.
 *
 * @param findings - Array of findings for the category
 * @returns CategoryGrade with grade, score, and finding counts
 */
export function calculateCategoryGrade(findings: Finding[]): CategoryGrade {
  const score = calculateCategoryScore(findings);
  return {
    grade: scoreToGrade(score),
    score,
    findingCount: findings.length,
    errors: findings.filter(f => f.severity === 'error').length,
    warnings: findings.filter(f => f.severity === 'warning').length,
    infos: findings.filter(f => f.severity === 'info').length,
  };
}

/**
 * Calculate overall weighted score from category scores.
 * Failed categories (null) are excluded from the weighted average.
 *
 * @param categoryScores - Map of category name to score (or null if failed)
 * @returns Weighted average score from 0-100
 */
export function calculateOverallScore(
  categoryScores: Record<string, number | null>
): number {
  let totalWeight = 0;
  let weightedSum = 0;

  for (const [category, weight] of Object.entries(CATEGORY_WEIGHTS)) {
    const score = categoryScores[category];
    if (score !== null && score !== undefined) {
      weightedSum += score * weight;
      totalWeight += weight;
    }
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
}

/**
 * Create a grade result for a failed/null category.
 * Returns F grade with 0 score and no findings.
 */
function createNullGrade(): CategoryGrade {
  return {
    grade: 'F',
    score: 0,
    findingCount: 0,
    errors: 0,
    warnings: 0,
    infos: 0,
  };
}

/**
 * Transform AnalysisResult into GradedAnalysisResult.
 * Calculates grades for each category and an overall weighted grade.
 *
 * @param result - Raw analysis result from runAnalysis
 * @returns GradedAnalysisResult with grades for all categories
 */
export function gradeAnalysisResult(result: AnalysisResult): GradedAnalysisResult {
  // Calculate performance grade using Lighthouse score directly
  // This aligns with industry-standard tools like GTmetrix
  const performanceGrade: CategoryGrade = result.performance
    ? (() => {
        const lighthouseScore = result.performance.scores?.performance ?? null;
        const score = calculatePerformanceScore(lighthouseScore, result.performance.findings);
        const findings = result.performance.findings;
        return {
          grade: scoreToGrade(score),
          score,
          findingCount: findings.length,
          errors: findings.filter(f => f.severity === 'error').length,
          warnings: findings.filter(f => f.severity === 'warning').length,
          infos: findings.filter(f => f.severity === 'info').length,
        };
      })()
    : createNullGrade();

  // Calculate grade for each category
  const categoryGrades = {
    seo: result.seo ? calculateCategoryGrade(result.seo.findings) : createNullGrade(),
    performance: performanceGrade,
    security: result.security ? calculateCategoryGrade(result.security.findings) : createNullGrade(),
    mobile: result.mobile ? calculateCategoryGrade(result.mobile.findings) : createNullGrade(),
    ux: result.ux ? calculateCategoryGrade(result.ux.findings) : createNullGrade(),
    content: result.content ? calculateCategoryGrade(result.content.findings) : createNullGrade(),
    bestPractices: result.bestPractices ? calculateCategoryGrade(result.bestPractices.findings) : createNullGrade(),
    responsiveness: result.responsiveness ? calculateCategoryGrade(result.responsiveness.findings) : createNullGrade(),
    crawlability: result.crawlability ? calculateCategoryGrade(result.crawlability.findings) : createNullGrade(),
  };

  // Build scores map for overall calculation (null for failed categories)
  const categoryScores: Record<string, number | null> = {
    seo: result.seo ? categoryGrades.seo.score : null,
    performance: result.performance ? categoryGrades.performance.score : null,
    security: result.security ? categoryGrades.security.score : null,
    mobile: result.mobile ? categoryGrades.mobile.score : null,
    ux: result.ux ? categoryGrades.ux.score : null,
    content: result.content ? categoryGrades.content.score : null,
    bestPractices: result.bestPractices ? categoryGrades.bestPractices.score : null,
    responsiveness: result.responsiveness ? categoryGrades.responsiveness.score : null,
    crawlability: result.crawlability ? categoryGrades.crawlability.score : null,
  };

  const overallScore = calculateOverallScore(categoryScores);
  const overall: GradeResult = {
    grade: scoreToGrade(overallScore),
    score: overallScore,
  };

  return {
    ...result,
    grades: {
      overall,
      ...categoryGrades,
    },
  };
}
