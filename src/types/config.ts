/**
 * Branding configuration for HTML reports.
 * Loaded from .website-analyser.json or website-analyser.config.json
 */
export interface BrandingConfig {
  /** Company name displayed in report header/footer */
  companyName?: string;
  /** Consultant name for personalized reports */
  consultantName?: string;
  /** Consultant title/role */
  consultantTitle?: string;
  /** Consultant email */
  consultantEmail?: string;
  /** Consultant phone */
  consultantPhone?: string;
  /** Logo URL (displayed in header) */
  logo?: string;
  /** Primary brand color (hex, e.g., #2563eb) */
  primaryColor?: string;
  /** Secondary brand color (hex) */
  secondaryColor?: string;
  /** Accent color for highlights (hex) */
  accentColor?: string;
  /** Custom footer text */
  footerText?: string;
  /** Tagline displayed below company name */
  tagline?: string;
}
