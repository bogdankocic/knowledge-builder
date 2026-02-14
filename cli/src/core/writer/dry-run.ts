/**
 * Dry run preview utilities for Knowledge Builder CLI
 * 
 * Provides functions for previewing what would be written without actually
 * writing files. Useful for validation and user confirmation.
 */

import type { FormattedOutput, OutputFile } from '../../formatters/index.js';
import type { Script } from '../index.js';
import { join, resolve } from 'path';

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
 * Format bytes into human-readable string
 */
function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
}

/**
 * Check if a file exists (imported from backup module)
 */
async function checkFileExists(filePath: string): Promise<boolean> {
    try {
        const { access, constants } = await import('fs/promises');
        await access(filePath, constants.F_OK);
        return true;
    } catch {
        return false;
    }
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
export async function previewWrite(
    output: FormattedOutput,
    projectRoot: string
): Promise<PreviewResult> {
    const absoluteProjectRoot = resolve(projectRoot);
    const previewFiles: PreviewFile[] = [];
    let totalSize = 0;
    let newFiles = 0;
    let overwrittenFiles = 0;

    for (const file of output.files) {
        const absolutePath = join(absoluteProjectRoot, file.path);
        const size = Buffer.byteLength(file.content, 'utf-8');
        const exists = await checkFileExists(absolutePath);

        const previewFile: PreviewFile = {
            absolutePath,
            relativePath: file.path,
            size,
            sizeFormatted: formatBytes(size),
            exists,
            wouldOverwrite: exists
        };

        previewFiles.push(previewFile);
        totalSize += size;

        if (exists) {
            overwrittenFiles++;
        } else {
            newFiles++;
        }
    }

    return {
        files: previewFiles,
        totalSize,
        totalSizeFormatted: formatBytes(totalSize),
        newFiles,
        overwrittenFiles,
        projectRoot: absoluteProjectRoot
    };
}

/**
 * Preview what would be written for multiple formatted outputs
 * 
 * @param outputs - Array of formatted outputs to preview
 * @param projectRoot - Absolute path to the project root
 * @returns Combined preview result
 */
export async function previewWrites(
    outputs: FormattedOutput[],
    projectRoot: string
): Promise<PreviewResult> {
    const results = await Promise.all(
        outputs.map(output => previewWrite(output, projectRoot))
    );

    // Combine all results
    const allFiles = results.flatMap(r => r.files);
    const totalSize = results.reduce((sum, r) => sum + r.totalSize, 0);
    const newFiles = results.reduce((sum, r) => sum + r.newFiles, 0);
    const overwrittenFiles = results.reduce((sum, r) => sum + r.overwrittenFiles, 0);

    return {
        files: allFiles,
        totalSize,
        totalSizeFormatted: formatBytes(totalSize),
        newFiles,
        overwrittenFiles,
        projectRoot: resolve(projectRoot)
    };
}

/**
 * Preview what scripts would be copied
 * 
 * @param scripts - Array of scripts to preview
 * @param destDir - Destination directory
 * @returns Script preview result
 */
export async function previewScriptCopies(
    scripts: Script[],
    destDir: string
): Promise<ScriptPreviewResult> {
    const { stat } = await import('fs/promises');
    const absoluteDestDir = resolve(destDir);

    const scriptPreviews: ScriptPreviewResult['scripts'] = [];

    for (const script of scripts) {
        const destPath = join(absoluteDestDir, script.name);
        let size = 0;

        // Get size from content if available, otherwise try to stat the file
        if (script.content) {
            size = Buffer.byteLength(script.content, 'utf-8');
        } else {
            try {
                const stats = await stat(script.path);
                size = stats.size;
            } catch {
                // If we can't stat, use 0
                size = 0;
            }
        }

        const exists = await checkFileExists(destPath);

        scriptPreviews.push({
            source: script.path,
            destination: destPath,
            size,
            exists
        });
    }

    return {
        scripts: scriptPreviews,
        totalSize: scriptPreviews.reduce((sum, s) => sum + s.size, 0)
    };
}

/**
 * Format a preview result for display
 * 
 * @param result - Preview result to format
 * @returns Formatted string for console output
 */
export function formatPreviewResult(result: PreviewResult): string {
    const lines: string[] = [
        `Dry Run Preview: ${result.projectRoot}`,
        '='.repeat(50),
        ''
    ];

    if (result.files.length === 0) {
        lines.push('No files to write.');
        return lines.join('\n');
    }

    lines.push('Files to write:');
    lines.push('');

    for (const file of result.files) {
        const status = file.wouldOverwrite ? '[OVERWRITE]' : '[NEW]';
        lines.push(`  ${status} ${file.relativePath} (${file.sizeFormatted})`);
    }

    lines.push('');
    lines.push('Summary:');
    lines.push(`  Total files: ${result.files.length}`);
    lines.push(`  New files: ${result.newFiles}`);
    lines.push(`  Overwritten: ${result.overwrittenFiles}`);
    lines.push(`  Total size: ${result.totalSizeFormatted}`);

    return lines.join('\n');
}
