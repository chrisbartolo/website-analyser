/**
 * Viewport meta tag analyzer.
 * Implements MOB-01: Viewport meta tag presence and configuration analysis.
 */

import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Viewport configuration data.
 */
export interface ViewportConfig {
  /** Raw content attribute value */
  content: string | null;
  /** Parsed width value */
  width: string | null;
  /** Parsed initial-scale value */
  initialScale: number | null;
  /** Parsed maximum-scale value */
  maximumScale: number | null;
  /** Parsed minimum-scale value */
  minimumScale: number | null;
  /** Parsed user-scalable value */
  userScalable: boolean | null;
}

/**
 * Result of viewport meta tag analysis.
 */
export interface ViewportAnalysisResult {
  /** Whether viewport meta tag exists */
  exists: boolean;
  /** Parsed viewport configuration */
  config: ViewportConfig;
  /** Whether configuration is mobile-friendly */
  isMobileFriendly: boolean;
  /** Whether zooming is enabled */
  zoomEnabled: boolean;
  /** Analysis findings */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/**
 * Parse viewport meta tag content into configuration object.
 */
function parseViewportContent(content: string): Omit<ViewportConfig, 'content'> {
  const config: Omit<ViewportConfig, 'content'> = {
    width: null,
    initialScale: null,
    maximumScale: null,
    minimumScale: null,
    userScalable: null,
  };

  // Split by comma or semicolon and parse each directive
  const directives = content.split(/[,;]/).map((d) => d.trim());

  for (const directive of directives) {
    const [key, value] = directive.split('=').map((s) => s.trim().toLowerCase());

    switch (key) {
      case 'width':
        config.width = value;
        break;
      case 'initial-scale':
        config.initialScale = parseFloat(value);
        break;
      case 'maximum-scale':
        config.maximumScale = parseFloat(value);
        break;
      case 'minimum-scale':
        config.minimumScale = parseFloat(value);
        break;
      case 'user-scalable':
        config.userScalable = value !== 'no' && value !== '0';
        break;
    }
  }

  return config;
}

/**
 * Analyze viewport meta tag presence and configuration.
 *
 * @param $ - CheerioAPI instance loaded with HTML
 * @returns Viewport analysis result
 */
export function analyzeViewport($: CheerioAPI): ViewportAnalysisResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];

  // Find viewport meta tag
  const viewportTag = $('meta[name="viewport"]');
  const exists = viewportTag.length > 0;
  const content = viewportTag.attr('content') || null;

  // Parse configuration
  const parsedConfig = content ? parseViewportContent(content) : {
    width: null,
    initialScale: null,
    maximumScale: null,
    minimumScale: null,
    userScalable: null,
  };

  const config: ViewportConfig = {
    content,
    ...parsedConfig,
  };

  // Determine if mobile-friendly
  let isMobileFriendly = false;
  if (exists && config.width === 'device-width') {
    isMobileFriendly = true;
  }

  // Determine if zoom is enabled
  let zoomEnabled = true;
  if (config.userScalable === false) {
    zoomEnabled = false;
  } else if (config.maximumScale !== null && config.maximumScale <= 1) {
    zoomEnabled = false;
  }

  // Generate findings and recommendations

  if (!exists) {
    findings.push({
      severity: 'error',
      code: 'MOB_VIEWPORT_MISSING',
      message: 'Missing viewport meta tag',
      details: 'The viewport meta tag is essential for responsive design and mobile-friendly rendering.',
    });

    recommendations.push({
      priority: 'high',
      code: 'MOB_ADD_VIEWPORT',
      message: 'Add viewport meta tag for mobile responsiveness',
      codeExample: `<meta name="viewport" content="width=device-width, initial-scale=1">`,
    });
  } else {
    // Check for width=device-width
    if (config.width !== 'device-width') {
      findings.push({
        severity: 'warning',
        code: 'MOB_VIEWPORT_WIDTH_NOT_DEVICE',
        message: `Viewport width is not set to device-width: "${config.width || 'not set'}"`,
        details: 'Using width=device-width ensures the page adapts to the device screen width.',
      });

      recommendations.push({
        priority: 'high',
        code: 'MOB_SET_DEVICE_WIDTH',
        message: 'Set viewport width to device-width',
        codeExample: `<meta name="viewport" content="width=device-width, initial-scale=1">`,
      });
    }

    // Check for initial-scale
    if (config.initialScale === null) {
      findings.push({
        severity: 'info',
        code: 'MOB_VIEWPORT_NO_INITIAL_SCALE',
        message: 'Viewport initial-scale not set',
        details: 'Setting initial-scale=1 is recommended for consistent rendering.',
      });

      recommendations.push({
        priority: 'low',
        code: 'MOB_SET_INITIAL_SCALE',
        message: 'Add initial-scale=1 to viewport meta tag',
        codeExample: `<meta name="viewport" content="width=device-width, initial-scale=1">`,
      });
    } else if (config.initialScale !== 1) {
      findings.push({
        severity: 'info',
        code: 'MOB_VIEWPORT_CUSTOM_INITIAL_SCALE',
        message: `Viewport initial-scale is ${config.initialScale} (recommended: 1)`,
        details: 'Non-standard initial scale may affect user experience.',
      });
    }

    // Check for zoom restrictions (accessibility concern)
    if (!zoomEnabled) {
      findings.push({
        severity: 'warning',
        code: 'MOB_VIEWPORT_ZOOM_DISABLED',
        message: 'Viewport disables user zooming',
        details: 'Disabling zoom is an accessibility issue. Users with visual impairments need to zoom for readability.',
      });

      recommendations.push({
        priority: 'high',
        code: 'MOB_ENABLE_ZOOM',
        message: 'Enable user zooming for accessibility',
        codeExample: `<!-- Remove maximum-scale and user-scalable=no -->
<meta name="viewport" content="width=device-width, initial-scale=1">

<!-- Or if you must set limits, allow at least 5x zoom -->
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5">`,
      });
    }

    // Check for multiple viewport tags (potential issue)
    if (viewportTag.length > 1) {
      findings.push({
        severity: 'warning',
        code: 'MOB_VIEWPORT_MULTIPLE',
        message: `Multiple viewport meta tags found (${viewportTag.length})`,
        details: 'Only one viewport meta tag should be present. Multiple tags may cause unpredictable behavior.',
      });

      recommendations.push({
        priority: 'medium',
        code: 'MOB_REMOVE_DUPLICATE_VIEWPORT',
        message: 'Remove duplicate viewport meta tags',
      });
    }
  }

  return {
    exists,
    config,
    isMobileFriendly,
    zoomEnabled,
    findings,
    recommendations,
  };
}
