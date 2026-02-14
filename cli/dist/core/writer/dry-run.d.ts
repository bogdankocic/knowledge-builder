/**
 * Dry run preview utilities for Knowledge Builder CLI
 *
 * Provides functions for previewing what would be written without actually
 * writing files. Useful for validation and user confirmation.
 */
import type { FormattedOutput } from '../../formatters/index.js';
import type { Script } from '../index.js';
/**
 * Information about a single file that would be written
 */
export interface PreviewFile {
    /** Absolute path where the file would be written */
    absolutePath: string;
    /** Relative path from project root */
    relativePath: string;
    /** Size of the content in bytes */
    size: number;
    /** Size formatted for display (e.g., "1.5 KB") */
    sizeFormatted: string;
    /** Whether the file already exists */
    exists: boolean;
    /** Whether the file would be overwritten */
    wouldOverwrite: boolean;
}
/**
 * Result of previewing a formatted output
 */
export interface PreviewResult {
    /** All files that would be written */
    files: PreviewFile[];
    /** Total size in bytes */
    totalSize: number;
    /** Total size formatted for display */
    totalSizeFormatted: string;
    /** Number of new files that would be created */
    newFiles: number;
    /** Number of existing files that would be overwritten */
    overwrittenFiles: number;
    /** Project root path */
    projectRoot: string;
}
/**
 * Result of previewing script copies
 */
export interface ScriptPreviewResult {
    /** Scripts that would be copied */
    scripts: Array<{
        /** Source path */
        source: string;
        /** Destination path */
        destination: string;
        /** Size in bytes */
        size: number;
        /** Whether destination already exists */
        exists: boolean;
    }>;
    /** Total size in bytes */
    totalSize: number;
}
/**
 * Preview what would be written for a formatted output
 *
 * @param output - The formatted output to preview
 * @param projectRoot - Absolute path to the project root
 * @returns Preview result with file information
 *
 * @example
 * ```typescript
 * const preview = previewWrite(formattedOutput, '/project/root');
 * console.log(`Would write ${preview.files.length} files`);
 * console.log(`Total size: ${preview.totalSizeFormatted}`);
 * console.log(`New files: ${preview.newFiles}`);
 * console.log(`Overwritten: ${preview.overwrittenFiles}`);
 * ```
 */
export declare function previewWrite(output: FormattedOutput, projectRoot: string): Promise<PreviewResult>;
/**
 * Preview what would be written for multiple formatted outputs
 *
 * @param outputs - Array of formatted outputs to preview
 * @param projectRoot - Absolute path to the project root
 * @returns Combined preview result
 */
export declare function previewWrites(outputs: FormattedOutput[], projectRoot: string): Promise<PreviewResult>;
/**
 * Preview what scripts would be copied
 *
 * @param scripts - Array of scripts to preview
 * @param destDir - Destination directory
 * @returns Script preview result
 */
export declare function previewScriptCopies(scripts: Script[], destDir: string): Promise<ScriptPreviewResult>;
/**
 * Format a preview result for display
 *
 * @param result - Preview result to format
 * @returns Formatted string for console output
 */
export declare function formatPreviewResult(result: PreviewResult): string;
//# sourceMappingURL=dry-run.d.ts.map