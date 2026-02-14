/**
 * Backup handling utilities for Knowledge Builder CLI
 * 
 * Provides functions for creating backup files before overwriting.
 * Uses native fs/promises for file operations.
 */

import { copyFile, access, stat } from 'fs/promises';
import { constants } from 'fs';
import { dirname, basename, extname, join } from 'path';
import { ensureDirectory } from './directory.js';

/**
 * Generates a timestamp string for backup filenames
 * Format: YYYYMMDD_HHmmss
 */
function getTimestamp(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}

/**
 * Check if a file exists
 * 
 * @param filePath - Path to check
 * @returns true if file exists, false otherwise
 */
export async function fileExists(filePath: string): Promise<boolean> {
    try {
        await access(filePath, constants.F_OK);
        return true;
    } catch {
        return false;
    }
}

/**
 * Generate a backup filename with timestamp
 * 
 * @param filePath - Original file path
 * @returns Backup file path with timestamp
 * 
 * @example
 * ```typescript
 * generateBackupPath('/project/.cursor/rules/my-rule.md');
 * // Returns: /project/.cursor/rules/my-rule.md.20260214_123456.bak
 * ```
 */
export function generateBackupPath(filePath: string): string {
    const timestamp = getTimestamp();
    return `${filePath}.${timestamp}.bak`;
}

/**
 * Create a backup of an existing file
 * 
 * @param filePath - Path to the file to backup
 * @returns Backup file path if file existed and was backed up, null if file didn't exist
 * @throws Error if backup creation fails
 * 
 * @example
 * ```typescript
 * const backupPath = await backupFile('/project/.cursor/rules/my-rule.md');
 * if (backupPath) {
 *   console.log(`Backup created at: ${backupPath}`);
 * } else {
 *   console.log('No existing file to backup');
 * }
 * ```
 */
export async function backupFile(filePath: string): Promise<string | null> {
    // Check if file exists
    if (!(await fileExists(filePath))) {
        return null;
    }

    // Get file stats to verify it's a file (not a directory)
    const stats = await stat(filePath);
    if (stats.isDirectory()) {
        throw new Error(`Cannot backup directory: ${filePath}`);
    }

    // Generate backup path
    const backupPath = generateBackupPath(filePath);

    // Ensure parent directory exists (should already exist, but just in case)
    await ensureDirectory(dirname(backupPath));

    // Copy the file to backup location
    await copyFile(filePath, backupPath);

    return backupPath;
}

/**
 * Create backups for multiple files
 * 
 * @param filePaths - Array of file paths to backup
 * @returns Object with backup results for each file
 * 
 * @example
 * ```typescript
 * const results = await backupFiles([
 *   '/project/.cursor/rules/rule1.md',
 *   '/project/.cursor/rules/rule2.md'
 * ]);
 * 
 * for (const [file, backupPath] of Object.entries(results)) {
 *   if (backupPath) {
 *     console.log(`${file} -> ${backupPath}`);
 *   }
 * }
 * ```
 */
export async function backupFiles(filePaths: string[]): Promise<Record<string, string | null>> {
    const results: Record<string, string | null> = {};

    await Promise.all(
        filePaths.map(async (filePath) => {
            try {
                results[filePath] = await backupFile(filePath);
            } catch (error) {
                // Store the error as null but log it
                console.error(`Failed to backup ${filePath}:`, error);
                results[filePath] = null;
            }
        })
    );

    return results;
}

/**
 * Get the most recent backup file for a given file
 * 
 * @param filePath - Original file path
 * @param backupDir - Directory to search for backups (defaults to same directory as file)
 * @returns Path to the most recent backup, or null if no backup exists
 */
export async function getLatestBackup(
    filePath: string,
    backupDir?: string
): Promise<string | null> {
    const { readdir } = await import('fs/promises');

    const dir = backupDir ?? dirname(filePath);
    const fileName = basename(filePath);

    try {
        const files = await readdir(dir);

        // Find all backup files for this file
        const backupPattern = new RegExp(`^${fileName}\\.\\d{8}_\\d{6}\\.bak$`);
        const backupFiles = files
            .filter(f => backupPattern.test(f))
            .sort()
            .reverse(); // Most recent first

        const latestBackup = backupFiles[0];
        if (!latestBackup) {
            return null;
        }

        return join(dir, latestBackup);
    } catch {
        return null;
    }
}
