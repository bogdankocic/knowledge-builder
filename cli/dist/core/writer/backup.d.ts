/**
 * Backup handling utilities for Knowledge Builder CLI
 *
 * Provides functions for creating backup files before overwriting.
 * Uses native fs/promises for file operations.
 */
/**
 * Check if a file exists
 *
 * @param filePath - Path to check
 * @returns true if file exists, false otherwise
 */
export declare function fileExists(filePath: string): Promise<boolean>;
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
export declare function generateBackupPath(filePath: string): string;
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
export declare function backupFile(filePath: string): Promise<string | null>;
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
export declare function backupFiles(filePaths: string[]): Promise<Record<string, string | null>>;
/**
 * Get the most recent backup file for a given file
 *
 * @param filePath - Original file path
 * @param backupDir - Directory to search for backups (defaults to same directory as file)
 * @returns Path to the most recent backup, or null if no backup exists
 */
export declare function getLatestBackup(filePath: string, backupDir?: string): Promise<string | null>;
//# sourceMappingURL=backup.d.ts.map