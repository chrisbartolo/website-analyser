/**
 * Readability analyzer for content analysis.
 * Calculates reading level using text-readability-ts library.
 * CONT-02: Reading level
 */
import type { CheerioAPI } from '../../utils/cheerio-loader.js';
import type { Finding, Recommendation } from '../../types/findings.js';
/**
 * Result of readability analysis.
 */
export interface ReadabilityAnalysisResult {
    /** Flesch Reading Ease score (0-100, higher = easier) */
    fleschReadingEase: number;
    /** Flesch-Kincaid Grade Level (US grade level) */
    fleschKincaidGrade: number;
    /** Text Standard (consensus grade level from multiple formulas) */
    textStandard: string;
    /** Word count of analyzed text */
    wordCount: number;
    /** Sentence count of analyzed text */
    sentenceCount: number;
    /** Average words per sentence */
    avgWordsPerSentence: number;
    /** Reading difficulty classification */
    difficulty: 'easy' | 'standard' | 'difficult' | 'very-difficult';
    /** Findings based on readability analysis */
    findings: Finding[];
    /** Recommendations for improving readability */
    recommendations: Recommendation[];
}
/**
 * Analyzes readability of page content.
 * Extracts main content (excluding nav/footer) and calculates reading level.
 *
 * @param $ - Cheerio instance with loaded HTML (will be modified)
 * @returns Readability analysis result with scores, findings, and recommendations
 */
export declare function analyzeReadability($: CheerioAPI): ReadabilityAnalysisResult;
//# sourceMappingURL=readability-analyzer.d.ts.map