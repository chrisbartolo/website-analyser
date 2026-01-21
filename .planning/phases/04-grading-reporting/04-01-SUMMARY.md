---
phase: "04-grading-reporting"
plan: "01"
subsystem: "grading"
tags: ["types", "grades", "thresholds", "branding"]

dependency-graph:
  requires: ["03-*"]
  provides: ["grade-types", "branding-config", "threshold-constants"]
  affects: ["04-02", "04-03", "04-04"]

tech-stack:
  added: []
  patterns: ["type-driven-development", "const-configuration"]

key-files:
  created:
    - "src/types/grades.ts"
    - "src/types/config.ts"
    - "src/grading/thresholds.ts"
    - "src/grading/index.ts"
  modified:
    - "src/types/index.ts"

decisions:
  - id: "grade-thresholds"
    choice: "A>=90, B>=80, C>=70, D>=60, F<60"
    rationale: "Standard academic grading scale familiar to users"
  - id: "category-weights"
    choice: "Performance 20%, SEO 15%, Security 15%, others 5-10%"
    rationale: "Performance most visible to users, weighted highest"
  - id: "severity-deductions"
    choice: "error=10, warning=3, info=1"
    rationale: "Errors significantly impact score, info minimal impact"

metrics:
  duration: "1m 38s"
  completed: "2026-01-21"
---

# Phase 4 Plan 1: Grade Types and Thresholds Summary

**One-liner:** Type definitions for grading system (LetterGrade, CategoryGrade, GradedAnalysisResult) plus threshold constants for scoring.

## What Was Built

### Grade Types (`src/types/grades.ts`)

Defined the core grading type system:

- `LetterGrade`: Union type `'A' | 'B' | 'C' | 'D' | 'F'`
- `GradeResult`: Interface with `grade` and `score` (0-100)
- `CategoryGrade`: Extends `GradeResult` with finding breakdown (errors, warnings, infos)
- `GradedAnalysisResult`: Extends `AnalysisResult` with grades for all 9 categories

### Branding Config (`src/types/config.ts`)

Defined `BrandingConfig` interface for HTML report customization:
- `companyName`: Header/footer display
- `logo`: Logo URL
- `primaryColor`, `secondaryColor`: Brand colors (hex)
- `footerText`: Custom footer

### Grading Thresholds (`src/grading/thresholds.ts`)

Established scoring constants:

```typescript
GRADE_THRESHOLDS = { A: 90, B: 80, C: 70, D: 60 }  // F < 60
CATEGORY_WEIGHTS = {
  performance: 20, seo: 15, security: 15,
  mobile: 10, ux: 10, content: 10, bestPractices: 10,
  responsiveness: 5, crawlability: 5
}  // Sum: 100
SEVERITY_WEIGHTS = { error: 10, warning: 3, info: 1 }
```

Plus `scoreToGrade(score)` function for conversion.

## Commit History

| Hash | Type | Description |
|------|------|-------------|
| d414f88 | feat | Create grade types (LetterGrade, GradeResult, CategoryGrade, GradedAnalysisResult) |
| 87e1181 | feat | Create branding config types and grading thresholds |
| 74b16ba | feat | Re-export grade and config types from types index |

## Verification Results

- [x] `npx tsc --noEmit` passes
- [x] `src/types/grades.ts` exports LetterGrade, GradeResult, CategoryGrade, GradedAnalysisResult
- [x] `src/types/config.ts` exports BrandingConfig
- [x] `src/grading/thresholds.ts` exports GRADE_THRESHOLDS, CATEGORY_WEIGHTS, SEVERITY_WEIGHTS, scoreToGrade
- [x] `src/types/index.ts` re-exports all new types
- [x] Weights in CATEGORY_WEIGHTS sum to 100

## Deviations from Plan

None - plan executed exactly as written.

## Dependencies for Next Plans

This plan provides foundation types for:
- **04-02**: Grader implementation will use `CategoryGrade`, `GradedAnalysisResult`, `scoreToGrade`
- **04-03**: HTML generator will use `BrandingConfig`, grade types for display
- **04-04**: JSON exporter will use `GradedAnalysisResult` for output format

## Next Phase Readiness

Ready to proceed with 04-02 (grader implementation). All required types and constants are in place.
