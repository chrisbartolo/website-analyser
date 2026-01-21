/**
 * Grade thresholds and scoring constants for the grading system.
 */

import type { LetterGrade } from '../types/grades.js';
import type { Severity } from '../types/findings.js';

/**
 * Grade threshold boundaries (minimum score for each grade).
 * A >= 90, B >= 80, C >= 70, D >= 60, F < 60
 */
export const GRADE_THRESHOLDS: Record<Exclude<LetterGrade, 'F'>, number> = {
  A: 90,
  B: 80,
  C: 70,
  D: 60,
};

/**
 * Category weights for overall score calculation.
 * Weights sum to 100 for percentage-based scoring.
 */
export const CATEGORY_WEIGHTS: Record<string, number> = {
  seo: 15,
  performance: 20,
  security: 15,
  mobile: 10,
  ux: 10,
  content: 10,
  bestPractices: 10,
  responsiveness: 5,
  crawlability: 5,
};

/**
 * Point deductions per finding severity.
 * Score = 100 - sum(deductions), clamped to [0, 100]
 */
export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  error: 10,
  warning: 3,
  info: 1,
};

/**
 * Convert numeric score to letter grade.
 *
 * @param score - Numeric score from 0-100
 * @returns Letter grade (A, B, C, D, or F)
 */
export function scoreToGrade(score: number): LetterGrade {
  if (score >= GRADE_THRESHOLDS.A) return 'A';
  if (score >= GRADE_THRESHOLDS.B) return 'B';
  if (score >= GRADE_THRESHOLDS.C) return 'C';
  if (score >= GRADE_THRESHOLDS.D) return 'D';
  return 'F';
}
