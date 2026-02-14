/**
 * Summary Reporter
 *
 * Generates execution summary reports for CLI output.
 * Provides detailed statistics on skill processing results.
 */
import type { Tool } from '../core/index.js';
/**
 * Result of processing a single skill for a single tool
 */
export interface ExecutionResult {
    /** Name of the processed skill */
    skillName: string;
    /** Target tool for the skill */
    tool: Tool;
    /** Whether the transformation and write succeeded */
    success: boolean;
    /** Number of files written */
    filesWritten: number;
    /** Number of files skipped (already existed, etc.) */
    filesSkipped: number;
    /** Processing duration in milliseconds */
    duration: number;
    /** Error message if failed */
    error?: string;
}
/**
 * Aggregated statistics from execution results
 */
export interface SummaryStats {
    /** Total number of skills processed */
    totalSkills: number;
    /** Number of successful transformations */
    successfulSkills: number;
    /** Number of failed transformations */
    failedSkills: number;
    /** Unique tools that were targeted */
    toolsUsed: Tool[];
    /** Total files written across all skills */
    totalFilesWritten: number;
    /** Total files skipped across all skills */
    totalFilesSkipped: number;
    /** Total execution duration in milliseconds */
    totalDuration: number;
    /** Number of errors encountered */
    errorCount: number;
    /** Number of warnings generated */
    warningCount: number;
}
/**
 * Options for summary generation
 */
export interface SummaryOptions {
    /** Whether to show detailed per-skill breakdown */
    detailed?: boolean;
    /** Whether to show timing information */
    showTiming?: boolean;
    /** Custom title for the summary */
    title?: string;
    /** Project path being processed */
    projectPath?: string;
}
/**
 * Calculate aggregated statistics from execution results
 *
 * @param results - Array of execution results
 * @returns Aggregated statistics
 */
export declare function calculateStats(results: ExecutionResult[]): SummaryStats;
/**
 * Generate a summary string from execution results
 *
 * @param results - Array of execution results
 * @param options - Summary generation options
 * @returns Formatted summary string
 *
 * @example
 * ```typescript
 * const results = [
 *   { skillName: 'testing', tool: 'cursor', success: true, filesWritten: 1, filesSkipped: 0, duration: 150 },
 *   { skillName: 'code-review', tool: 'cursor', success: true, filesWritten: 1, filesSkipped: 0, duration: 120 },
 * ];
 *
 * console.log(generateSummary(results));
 * // Output:
 * // ═══════════════════════════════════════════
 * // SUMMARY
 * // ═══════════════════════════════════════════
 * // Skills processed: 2
 * // Tools targeted: cursor
 * // Files written: 2
 * // Duration: 0.3s
 * //
 * // ✓ All skills generated successfully!
 * ```
 */
export declare function generateSummary(results: ExecutionResult[], options?: SummaryOptions): string;
/**
 * Generate a detailed breakdown per skill
 *
 * @param results - Array of execution results
 * @returns Formatted detailed breakdown string
 */
export declare function generateDetailedBreakdown(results: ExecutionResult[]): string;
/**
 * Generate a compact one-line summary
 *
 * @param results - Array of execution results
 * @returns One-line summary string
 */
export declare function generateCompactSummary(results: ExecutionResult[]): string;
/**
 * Print summary to console
 *
 * @param results - Array of execution results
 * @param options - Summary generation options
 */
export declare function printSummary(results: ExecutionResult[], options?: SummaryOptions): void;
/**
 * Create an empty execution result
 *
 * @param skillName - Name of the skill
 * @param tool - Target tool
 * @returns Empty execution result
 */
export declare function createEmptyResult(skillName: string, tool: Tool): ExecutionResult;
/**
 * Create a successful execution result
 *
 * @param skillName - Name of the skill
 * @param tool - Target tool
 * @param filesWritten - Number of files written
 * @param duration - Processing duration in ms
 * @returns Successful execution result
 */
export declare function createSuccessResult(skillName: string, tool: Tool, filesWritten: number, duration: number): ExecutionResult;
/**
 * Create a failed execution result
 *
 * @param skillName - Name of the skill
 * @param tool - Target tool
 * @param error - Error message
 * @param duration - Processing duration in ms
 * @returns Failed execution result
 */
export declare function createFailedResult(skillName: string, tool: Tool, error: string, duration?: number): ExecutionResult;
//# sourceMappingURL=summary.d.ts.map