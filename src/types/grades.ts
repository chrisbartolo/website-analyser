/**
 * Type definitions for the grading system.
 * Used to assign letter grades to analysis results.
 */

import type { AnalysisResult } from '../analyzer.js';

/**
 * Letter grades from A (best) to F (worst).
 */
export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';

/**
 * Grade result with letter grade and numeric score.
 */
export interface GradeResult {
  /** Letter grade (A, B, C, D, F) */
  grade: LetterGrade;
  /** Numeric score from 0-100 */
  score: number;
}

/**
 * Category-specific grade with finding breakdown.
 */
export interface CategoryGrade extends GradeResult {
  /** Total number of findings in this category */
  findingCount: number;
  /** Number of error-severity findings */
  errors: number;
  /** Number of warning-severity findings */
  warnings: number;
  /** Number of info-severity findings */
  infos: number;
}

/**
 * Analysis result extended with grades for all categories.
 */
export interface GradedAnalysisResult extends AnalysisResult {
  grades: {
    /** Overall weighted grade across all categories */
    overall: GradeResult;
    /** SEO category grade */
    seo: CategoryGrade;
    /** Performance category grade */
    performance: CategoryGrade;
    /** Security category grade */
    security: CategoryGrade;
    /** Mobile optimization category grade */
    mobile: CategoryGrade;
    /** User experience category grade */
    ux: CategoryGrade;
    /** Content architecture category grade */
    content: CategoryGrade;
    /** Best practices category grade */
    bestPractices: CategoryGrade;
    /** Responsiveness category grade */
    responsiveness: CategoryGrade;
    /** Crawlability category grade */
    crawlability: CategoryGrade;
  };
}
