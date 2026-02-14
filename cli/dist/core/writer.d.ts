/**
 * Main file writer module for Knowledge Builder CLI
 *
 * Provides high-level functions for writing transformed skills to target directories.
 * Handles all output scenarios with proper error handling, backups, and dry-run support.
 */
import type { TransformedSkill } from './index.js';
import type { Formatter, FormattedOutput } from '../formatters/index.js';
/**
 * Options for writing output files
 */
export interface WriteOptions {
    /** Preview without writing */
    dryRun: boolean;
    /** Overwrite existing files */
    overwrite: boolean;
    /** Create .bak of existing files before overwriting */
    backupExisting: boolean;
    /** Create directories if missing */
    createDirs: boolean;
}
/**
 * Error information for a failed write
 */
export interface WriteError {
    /** File that failed to write */
    file: string;
    /** Error message */
    error: string;
}
/**
 * Result of writing output files
 */
export interface WriteResult {
    /** Whether the overall operation was successful */
    success: boolean;
    /** Files that were successfully written */
    filesWritten: string[];
    /** Files that were skipped (already exist and overwrite=false) */
    filesSkipped: string[];
    /** Errors that occurred during writing */
    errors: WriteError[];
    /** Duration of the operation in milliseconds */
    duration: number;
    /** Backup paths created (if backupExisting was true) */
    backupsCreated: string[];
}
/**
 * Result of writing a single skill
 */
export interface SkillWriteResult extends WriteResult {
    /** Name of the skill that was written */
    skillName: string;
    /** Target tool the skill was formatted for */
    targetTool: string;
    /** Script copy results if scripts were copied */
    scriptResults?: import('./writer/copy.js').CopyResult;
}
/**
 * Default write options
 */
export declare const DEFAULT_WRITE_OPTIONS: WriteOptions;
/**
 * Write a formatted output to a project directory
 *
 * @param output - The formatted output to write
 * @param projectRoot - Absolute path to the project root
 * @param options - Write options
 * @returns Write result with success status and file information
 *
 * @example
 * ```typescript
 * const result = await writeOutput(formattedOutput, '/project/root', {
 *   dryRun: false,
 *   overwrite: true,
 *   backupExisting: true,
 *   createDirs: true
 * });
 *
 * console.log(`Wrote ${result.filesWritten.length} files`);
 * console.log(`Skipped ${result.filesSkipped.length} files`);
 * ```
 */
export declare function writeOutput(output: FormattedOutput, projectRoot: string, options?: Partial<WriteOptions>): Promise<WriteResult>;
/**
 * Write a transformed skill using a formatter
 *
 * @param skill - The transformed skill to write
 * @param formatter - The formatter to use for output formatting
 * @param projectRoot - Absolute path to the project root
 * @param options - Write options
 * @returns Write result with skill information
 *
 * @example
 * ```typescript
 * const result = await writeSkill(transformedSkill, cursorFormatter, '/project/root', {
 *   dryRun: false,
 *   overwrite: true,
 *   backupExisting: true,
 *   createDirs: true
 * });
 *
 * console.log(`Wrote skill '${result.skillName}' for ${result.targetTool}`);
 * ```
 */
export declare function writeSkill(skill: TransformedSkill, formatter: Formatter, projectRoot: string, options?: Partial<WriteOptions>): Promise<SkillWriteResult>;
/**
 * Write multiple transformed skills using their respective formatters
 *
 * @param skills - Array of transformed skills to write
 * @param formatters - Array of formatters to use (one per skill or shared)
 * @param projectRoot - Absolute path to the project root
 * @param options - Write options
 * @returns Array of write results, one per skill
 *
 * @example
 * ```typescript
 * const results = await writeSkills(
 *   [skill1, skill2],
 *   [cursorFormatter, kilocodeFormatter],
 *   '/project/root',
 *   { overwrite: true }
 * );
 *
 * for (const result of results) {
 *   console.log(`${result.skillName}: ${result.success ? 'OK' : 'FAILED'}`);
 * }
 * ```
 */
export declare function writeSkills(skills: TransformedSkill[], formatters: Formatter[], projectRoot: string, options?: Partial<WriteOptions>): Promise<SkillWriteResult[]>;
/**
 * Preview what would be written without actually writing
 *
 * @param output - The formatted output to preview
 * @param projectRoot - Absolute path to the project root
 * @returns Preview result with file information
 */
export declare function previewWriteOnly(output: FormattedOutput, projectRoot: string): Promise<import('./writer/dry-run.js').PreviewResult>;
/**
 * Check if a write operation would succeed
 *
 * @param output - The formatted output to check
 * @param projectRoot - Absolute path to the project root
 * @param options - Write options to validate against
 * @returns Object with canWrite flag and any issues
 */
export declare function canWrite(output: FormattedOutput, projectRoot: string, options?: Partial<WriteOptions>): Promise<{
    canWrite: boolean;
    issues: string[];
}>;
//# sourceMappingURL=writer.d.ts.map