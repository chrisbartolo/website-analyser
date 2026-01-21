/**
 * Performance analyzers barrel export.
 * Re-exports all performance analysis functions and types.
 */

// Lighthouse runner
export { runLighthouseAudit } from './lighthouse-runner.js';
export type { LighthouseResult } from './lighthouse-runner.js';

// Image optimization
export { analyzeImageOptimization } from './image-optimizer.js';
export type { ImageOptimizationResult, ImageResource } from './image-optimizer.js';

// Blocking resources
export { analyzeBlockingResources } from './blocking-resources.js';
export type { BlockingResourcesResult, BlockingResource } from './blocking-resources.js';

// PageSpeed Insights
export { fetchPageSpeedInsights } from './pagespeed-insights.js';
export type {
  PageSpeedInsightsResult,
  FieldData,
  FieldMetric,
  OriginSummary,
  LoadingExperience,
} from './pagespeed-insights.js';
