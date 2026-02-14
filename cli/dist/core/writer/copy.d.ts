/**
 * Script copying utilities for Knowledge Builder CLI
 *
 * Provides functions for copying scripts from master/ to target directories.
 * Scripts are copied as-is (not transformed) and preserve executable permissions.
 */
import type { Script } from '../index.js';
/**
 * Options for copying scripts
 */
export interface CopyOptions {
    /** Create backups of existing files before overwriting */
    backupExisting?: boolean;
    /** Overwrite existing files */
    overwrite?: boolean;
    /** Create directories if they don't exist */
    createDirs?: boolean;
    /** Dry run - don't actually copy, just return what would happen */
    dryRun?: boolean;
}
/**
 * Result of copying a single script
 */
export interface CopyResultFile {
    /** Source script path */
    source: string;
    /** Destination path */
    destination: string;
    /** Whether the copy was successful */
    success: boolean;
    /** Error message if copy failed */
    error?: string;
    /** Whether the file was skipped (already exists and overwrite=false) */
    skipped: boolean;
    /** Backup path if a backup was created */
    backupPath?: string | undefined;
}
/**
 * Result of copying multiple scripts
 */
export interface CopyResult {
    /** All copy results */
    files: CopyResultFile[];
    /** Number of successfully copied files */
    copied: number;
    /** Number of skipped files */
    skipped: number;
    /** Number of failed copies */
    failed: number;
    /** Total duration in milliseconds */
    duration: number;
}
/**
 * Copy a single script to a destination
 *
 * @param script - Script to copy
 * @param destDir - Destination directory
 * @param options - Copy options
 * @returns Copy result for this script
 */
export declare function copyScript(script: Script, destDir: string, options?: CopyOptions): Promise<CopyResultFile>;
/**
 * Copy multiple scripts to a destination directory
 *
 * @param scripts - Array of scripts to copy
 * @param destDir - Destination directory
 * @param options - Copy options
 * @returns Combined copy result
 *
 * @example
 * ```typescript
 * const result = await copyScripts(scripts, '/project/.kilocode/skills/my-skill/scripts', {
 *   overwrite: true,
 *   backupExisting: true,
 *   createDirs: true
 * });
 *
 * console.log(`Copied ${result.copied} scripts`);
 * console.log(`Skipped ${result.skipped} scripts`);
 * console.log(`Failed ${result.failed} scripts`);
 * ```
 */
export declare function copyScripts(scripts: Script[], destDir: string, options?: CopyOptions): Promise<CopyResult>;
/**
 * Copy scripts to multiple destination directories
 *
 * @param scripts - Array of scripts to copy
 * @param destDirs - Array of destination directories
 * @param options - Copy options
 * @returns Array of copy results, one per destination
 */
export declare function copyScriptsToMany(scripts: Script[], destDirs: string[], options?: CopyOptions): Promise<CopyResult[]>;
/**
 * Read script content from disk
 *
 * @param scriptPath - Path to the script file
 * @returns Script object with content loaded
 */
export declare function readScriptContent(scriptPath: string): Promise<Script>;
/**
 * Load scripts with their content
 *
 * @param scripts - Array of scripts (may not have content loaded)
 * @returns Array of scripts with content loaded
 */
export declare function loadScriptContents(scripts: Script[]): Promise<Script[]>;
//# sourceMappingURL=copy.d.ts.map