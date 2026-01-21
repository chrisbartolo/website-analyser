/**
 * Mixed content analyzer.
 * Implements SEC-02: Mixed content detection from network requests.
 */

import type { Finding, Recommendation } from '../../types/findings.js';

/**
 * Result of mixed content analysis.
 */
export interface MixedContentResult {
  /** Whether the page is served over HTTPS */
  pageIsHttps: boolean;
  /** Whether mixed content was found */
  mixedContentFound: boolean;
  /** Resources loaded over HTTP on an HTTPS page */
  resources: { url: string; type: string }[];
  /** Analysis findings */
  findings: Finding[];
  /** Recommendations for improvement */
  recommendations: Recommendation[];
}

/** Resource type classification */
type ResourceType =
  | 'script'
  | 'stylesheet'
  | 'image'
  | 'font'
  | 'media'
  | 'fetch'
  | 'other';

/** Active content types that can execute code or change page behavior */
const ACTIVE_CONTENT_TYPES: ResourceType[] = ['script', 'stylesheet'];

/** Passive content types that cannot execute code */
const PASSIVE_CONTENT_TYPES: ResourceType[] = ['image', 'font', 'media'];

/**
 * Analyze page for mixed content issues.
 *
 * @param pageUrl - The URL of the page being analyzed
 * @param requestUrls - Array of resource requests made by the page
 * @returns Mixed content analysis result
 */
export function analyzeMixedContent(
  pageUrl: string,
  requestUrls: { url: string; type: string }[]
): MixedContentResult {
  const findings: Finding[] = [];
  const recommendations: Recommendation[] = [];
  const mixedResources: { url: string; type: string }[] = [];

  // Check if page is HTTPS
  const pageIsHttps = pageUrl.toLowerCase().startsWith('https://');

  if (!pageIsHttps) {
    // Page itself is HTTP, no mixed content possible (but HTTPS recommended)
    findings.push({
      severity: 'warning',
      code: 'SEC_NO_HTTPS',
      message: 'Page is not served over HTTPS',
      details:
        'The page is served over HTTP. HTTPS is required for security and SEO.',
    });
    recommendations.push({
      priority: 'high',
      code: 'SEC_ENABLE_HTTPS',
      message: 'Enable HTTPS for your website',
      codeExample: `# Using Let's Encrypt:
certbot --nginx -d yourdomain.com

# Or with Apache:
certbot --apache -d yourdomain.com`,
    });

    return {
      pageIsHttps: false,
      mixedContentFound: false,
      resources: [],
      findings,
      recommendations,
    };
  }

  // Page is HTTPS, check for HTTP resources
  for (const request of requestUrls) {
    const resourceUrl = request.url.toLowerCase();

    // Check if resource is loaded over HTTP
    if (resourceUrl.startsWith('http://')) {
      const resourceType = normalizeResourceType(request.type);
      mixedResources.push({
        url: request.url,
        type: resourceType,
      });
    }
  }

  // Generate findings based on mixed content found
  if (mixedResources.length > 0) {
    // Group by type for better reporting
    const activeContent = mixedResources.filter((r) =>
      ACTIVE_CONTENT_TYPES.includes(r.type as ResourceType)
    );
    const passiveContent = mixedResources.filter((r) =>
      PASSIVE_CONTENT_TYPES.includes(r.type as ResourceType) ||
      r.type === 'other' ||
      r.type === 'fetch'
    );

    // Active content is more severe
    if (activeContent.length > 0) {
      findings.push({
        severity: 'error',
        code: 'SEC_MIXED_CONTENT_ACTIVE',
        message: `Found ${activeContent.length} active mixed content resource(s)`,
        details: `Active mixed content (scripts, stylesheets) can be used for attacks. URLs: ${activeContent.map((r) => r.url).join(', ')}`,
      });

      for (const resource of activeContent) {
        recommendations.push({
          priority: 'high',
          code: 'SEC_FIX_MIXED_ACTIVE',
          message: `Update ${resource.type} resource to HTTPS`,
          codeExample: `<!-- Change from: -->
<${resource.type === 'script' ? 'script src' : 'link href'}="${resource.url}">

<!-- To: -->
<${resource.type === 'script' ? 'script src' : 'link href'}="${resource.url.replace('http://', 'https://')}">`,
        });
      }
    }

    // Passive content is a warning
    if (passiveContent.length > 0) {
      findings.push({
        severity: 'warning',
        code: 'SEC_MIXED_CONTENT_PASSIVE',
        message: `Found ${passiveContent.length} passive mixed content resource(s)`,
        details: `Passive mixed content (images, fonts, media) may cause browser warnings. URLs: ${passiveContent.map((r) => r.url).join(', ')}`,
      });

      // Group similar recommendations
      const passiveByType = new Map<string, string[]>();
      for (const resource of passiveContent) {
        const urls = passiveByType.get(resource.type) || [];
        urls.push(resource.url);
        passiveByType.set(resource.type, urls);
      }

      for (const [type, urls] of passiveByType) {
        recommendations.push({
          priority: 'medium',
          code: 'SEC_FIX_MIXED_PASSIVE',
          message: `Update ${urls.length} ${type} resource(s) to HTTPS`,
          codeExample: `<!-- Update URLs from http:// to https:// -->
<!-- Example: -->
${urls[0]} -> ${urls[0].replace('http://', 'https://')}`,
        });
      }
    }
  }

  return {
    pageIsHttps: true,
    mixedContentFound: mixedResources.length > 0,
    resources: mixedResources,
    findings,
    recommendations,
  };
}

/**
 * Normalize resource type from Puppeteer request type.
 */
function normalizeResourceType(type: string): ResourceType {
  const lowerType = type.toLowerCase();

  switch (lowerType) {
    case 'script':
      return 'script';
    case 'stylesheet':
      return 'stylesheet';
    case 'image':
      return 'image';
    case 'font':
      return 'font';
    case 'media':
      return 'media';
    case 'fetch':
    case 'xhr':
      return 'fetch';
    default:
      return 'other';
  }
}
