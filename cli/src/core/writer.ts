/**
 * Main file writer module for Knowledge Builder CLI
 * 
 * Provides high-level functions for writing transformed skills to target directories.
 * Handles all output scenarios with proper error handling, backups, and dry-run support.
 */

import { writeFile, access } from 'fs/promises';
import { join, resolve, dirname } from 'path';
import { constants } from 'fs';
import type { TransformedSkill, Script } from './index.js';
import type { Formatter, FormattedOutput, OutputFile } from '../formatters/index.js';
import {
    ensureDirectory,
    ensureParentDirectory,
    backupFile,
    fileExists,
    previewWrite,
    previewWrites,
    copyScripts
} from './writer/index.js';

// ============================================================================
// Types
// ============================================================================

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

// ============================================================================
// Default Options
// ============================================================================

/**
 * Default write options
 */
export const DEFAULT_WRITE_OPTIONS: WriteOptions = {
    dryRun: false,
    overwrite: true,
    backupExisting: false,
    createDirs: true
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Write a single output file to disk
 */
async function writeOutputFile(
    file: OutputFile,
    projectRoot: string,
    options: WriteOptions
): Promise<{ success: boolean; path: string; error?: string; skipped: boolean; backupPath?: string | undefined }> {
    const absolutePath = join(projectRoot, file.path);
    const result = {
        success: false,
        path: absolutePath,
        skipped: false
    };

    try {
        // Check if file exists
        const exists = await fileExists(absolutePath);

        // Skip if exists and not overwriting
        if (exists && !options.overwrite) {
            return { ...result, success: true, skipped: true };
        }

        // Dry run - don't actually write
        if (options.dryRun) {
            return { ...result, success: true };
        }

        // Create backup if requested
        let backupPath: string | undefined;
        if (exists && options.backupExisting) {
            backupPath = await backupFile(absolutePath) ?? undefined;
        }

        // Create parent directory if needed
        if (options.createDirs) {
            await ensureParentDirectory(absolutePath);
        }

        // Write the file
        await writeFile(absolutePath, file.content, 'utf-8');

        return { ...result, success: true, backupPath };
    } catch (error) {
        return {
            ...result,
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

// ============================================================================
// Main Functions
// ============================================================================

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
export async function writeOutput(
    output: FormattedOutput,
    projectRoot: string,
    options: Partial<WriteOptions> = {}
): Promise<WriteResult> {
    const startTime = Date.now();
    const opts: WriteOptions = { ...DEFAULT_WRITE_OPTIONS, ...options };
    const absoluteProjectRoot = resolve(projectRoot);

    const filesWritten: string[] = [];
    const filesSkipped: string[] = [];
    const errors: WriteError[] = [];
    const backupsCreated: string[] = [];

    // Process each file
    for (const file of output.files) {
        const result = await writeOutputFile(file, absoluteProjectRoot, opts);

        if (result.success) {
            if (result.skipped) {
                filesSkipped.push(result.path);
            } else {
                filesWritten.push(result.path);
            }
            if (result.backupPath) {
                backupsCreated.push(result.backupPath);
            }
        } else {
            errors.push({
                file: result.path,
                error: result.error ?? 'Unknown error'
            });
        }
    }

    return {
        success: errors.length === 0,
        filesWritten,
        filesSkipped,
        errors,
        duration: Date.now() - startTime,
        backupsCreated
    };
}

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
export async function writeSkill(
    skill: TransformedSkill,
    formatter: Formatter,
    projectRoot: string,
    options: Partial<WriteOptions> = {}
): Promise<SkillWriteResult> {
    const startTime = Date.now();
    const opts: WriteOptions = { ...DEFAULT_WRITE_OPTIONS, ...options };

    // Format the skill
    const output = formatter.format(skill);

    // Write the formatted output
    const writeResult = await writeOutput(output, projectRoot, opts);

    // Copy scripts if any
    let scriptResults;
    if (skill.scripts.length > 0) {
        const outputPath = formatter.getOutputPath(skill.name, resolve(projectRoot));
        const scriptsDir = join(dirname(outputPath), 'scripts');

        scriptResults = await copyScripts(skill.scripts, scriptsDir, {
            dryRun: opts.dryRun,
            overwrite: opts.overwrite,
            backupExisting: opts.backupExisting,
            createDirs: opts.createDirs
        });
    }

    return {
        ...writeResult,
        duration: Date.now() - startTime,
        skillName: skill.name,
        targetTool: skill.targetTool,
        ...(scriptResults ? { scriptResults } : {})
    };
}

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
export async function writeSkills(
    skills: TransformedSkill[],
    formatters: Formatter[],
    projectRoot: string,
    options: Partial<WriteOptions> = {}
): Promise<SkillWriteResult[]> {
    const results: SkillWriteResult[] = [];

    // If only one formatter is provided, use it for all skills
    const getFormatter = formatters.length === 1
        ? () => formatters[0]
        : (index: number) => formatters[index];

    for (let i = 0; i < skills.length; i++) {
        const skill = skills[i];

        // Skip if skill is undefined (shouldn't happen but TypeScript requires check)
        if (!skill) {
            continue;
        }

        const formatter = getFormatter(i);

        if (!formatter) {
            results.push({
                success: false,
                filesWritten: [],
                filesSkipped: [],
                errors: [{ file: skill.name, error: 'No formatter available' }],
                duration: 0,
                backupsCreated: [],
                skillName: skill.name,
                targetTool: skill.targetTool
            });
            continue;
        }

        const result = await writeSkill(skill, formatter, projectRoot, options);
        results.push(result);
    }

    return results;
}

/**
 * Preview what would be written without actually writing
 * 
 * @param output - The formatted output to preview
 * @param projectRoot - Absolute path to the project root
 * @returns Preview result with file information
 */
export async function previewWriteOnly(
    output: FormattedOutput,
    projectRoot: string
): Promise<import('./writer/dry-run.js').PreviewResult> {
    return previewWrite(output, projectRoot);
}

/**
 * Check if a write operation would succeed
 * 
 * @param output - The formatted output to check
 * @param projectRoot - Absolute path to the project root
 * @param options - Write options to validate against
 * @returns Object with canWrite flag and any issues
 */
export async function canWrite(
    output: FormattedOutput,
    projectRoot: string,
    options: Partial<WriteOptions> = {}
): Promise<{ canWrite: boolean; issues: string[] }> {
    const issues: string[] = [];
    const opts: WriteOptions = { ...DEFAULT_WRITE_OPTIONS, ...options };

    for (const file of output.files) {
        const absolutePath = join(projectRoot, file.path);

        // Check if file exists
        const exists = await fileExists(absolutePath);

        if (exists && !opts.overwrite) {
            issues.push(`File exists and overwrite is disabled: ${file.path}`);
        }

        // Check if parent directory exists or can be created
        if (opts.createDirs) {
            // Directory can be created, no issue
        } else {
            const parentDir = dirname(absolutePath);
            const parentExists = await fileExists(parentDir);
            if (!parentExists) {
                issues.push(`Parent directory does not exist: ${parentDir}`);
            }
        }
    }

    return {
        canWrite: issues.length === 0,
        issues
    };
}
