/**
 * Directory creation utilities for Knowledge Builder CLI
 *
 * Provides functions for creating directories with proper error handling.
 * Uses native fs/promises for file operations.
 */
/**
 * Error types for directory operations
 */
export type DirectoryErrorType = 'permission_denied' | 'path_exists_file' | 'invalid_path' | 'unknown';
/**
 * Custom error class for directory operations
 */
export declare class DirectoryError extends Error {
    readonly type: DirectoryErrorType;
    readonly path: string;
    constructor(type: DirectoryErrorType, path: string, originalError?: Error);
}
/**
 * Check if a directory exists
 *
 * @param dirPath - Path to check
 * @returns true if directory exists, false otherwise
 */
export declare function directoryExists(dirPath: string): Promise<boolean>;
/**
 * Ensure a directory exists, creating it and any parent directories if needed
 *
 * @param dirPath - Path to the directory to ensure exists
 * @throws DirectoryError if directory creation fails
 *
 * @example
 * ```typescript
 * await ensureDirectory('/project/.cursor/rules');
 * // Creates /project, /project/.cursor, and /project/.cursor/rules if needed
 * ```
 */
export declare function ensureDirectory(dirPath: string): Promise<void>;
/**
 * Ensure the parent directory of a file path exists
 *
 * @param filePath - Path to a file (the parent directory will be ensured)
 * @throws DirectoryError if directory creation fails
 *
 * @example
 * ```typescript
 * await ensureParentDirectory('/project/.cursor/rules/my-rule.md');
 * // Creates /project/.cursor/rules if it doesn't exist
 * ```
 */
export declare function ensureParentDirectory(filePath: string): Promise<void>;
/**
 * Ensure multiple directories exist
 *
 * @param dirPaths - Array of directory paths to ensure
 * @throws DirectoryError if any directory creation fails
 *
 * @example
 * ```typescript
 * await ensureDirectories([
 *   '/project/.cursor/rules',
 *   '/project/.kilocode/skills'
 * ]);
 * ```
 */
export declare function ensureDirectories(dirPaths: string[]): Promise<void>;
//# sourceMappingURL=directory.d.ts.map