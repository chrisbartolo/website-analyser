/**
 * Branding configuration for HTML reports.
 * Loaded from .website-analyser.json or website-analyser.config.json
 */
export interface BrandingConfig {
  /** Company name displayed in report header/footer */
  companyName?: string;
  /** Logo URL (displayed in header) */
  logo?: string;
  /** Primary brand color (hex, e.g., #2563eb) */
  primaryColor?: string;
  /** Secondary brand color (hex) */
  secondaryColor?: string;
  /** Custom footer text */
  footerText?: string;
}
