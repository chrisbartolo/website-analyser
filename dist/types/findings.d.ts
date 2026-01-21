/**
 * Shared types for analyzer findings and recommendations.
 * Used by SEO, Performance, and Security analyzers for consistent output format.
 */
/**
 * Severity level for findings.
 * - 'error': Critical issues that must be fixed
 * - 'warning': Important issues that should be addressed
 * - 'info': Informational notes or suggestions
 */
export type Severity = 'error' | 'warning' | 'info';
/**
 * Represents an issue discovered during analysis.
 */
export interface Finding {
    /** Severity level of the finding */
    severity: Severity;
    /** Unique code identifying the type of finding (e.g., 'SEO_MISSING_TITLE') */
    code: string;
    /** Human-readable description of the issue */
    message: string;
    /** Additional context or technical details about the finding */
    details?: string;
}
/**
 * Represents a recommended action to improve the analyzed area.
 */
export interface Recommendation {
    /** Priority level for addressing this recommendation */
    priority: 'high' | 'medium' | 'low';
    /** Unique code identifying the type of recommendation */
    code: string;
    /** Human-readable description of what should be done */
    message: string;
    /** Optional code snippet showing how to implement the recommendation */
    codeExample?: string;
}
//# sourceMappingURL=findings.d.ts.map