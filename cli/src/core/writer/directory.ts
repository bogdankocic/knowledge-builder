/**
 * Directory creation utilities for Knowledge Builder CLI
 * 
 * Provides functions for creating directories with proper error handling.
 * Uses native fs/promises for file operations.
 */

import { mkdir, access } from 'fs/promises';
import { dirname } from 'path';
import { constants } from 'fs';

/**
 * Error types for directory operations
 */
export type DirectoryErrorType =
    | 'permission_denied'
    | 'path_exists_file'
    | 'invalid_path'
    | 'unknown';

/**
 * Custom error class for directory operations
 */
export class DirectoryError extends Error {
    public readonly type: DirectoryErrorType;
    public readonly path: string;

    constructor(type: DirectoryErrorType, path: string, originalError?: Error) {
        const messages: Record<DirectoryErrorType, string> = {
            permission_denied: `Permission denied: Cannot create directory at '${path}'`,
            path_exists_file: `Path exists but is a file: '${path}'`,
            invalid_path: `Invalid path: '${path}'`,
            unknown: `Failed to create directory at '${path}': ${originalError?.message ?? 'Unknown error'}`
        };

        super(messages[type]);
        this.name = 'DirectoryError';
        this.type = type;
        this.path = path;
    }
}

/**
 * Check if a directory exists
 * 
 * @param dirPath - Path to check
 * @returns true if directory exists, false otherwise
 */
export async function directoryExists(dirPath: string): Promise<boolean> {
    try {
        await access(dirPath, constants.F_OK);
        return true;
    } catch {
        return false;
    }
}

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
export async function ensureDirectory(dirPath: string): Promise<void> {
    try {
        // Check if directory already exists
        if (await directoryExists(dirPath)) {
            return;
        }

        // Create directory with recursive option (creates parent dirs as needed)
        await mkdir(dirPath, { recursive: true });
    } catch (error) {
        // Handle specific error types
        if (error instanceof Error) {
            const nodeError = error as NodeJS.ErrnoException;

            if (nodeError.code === 'EACCES') {
                throw new DirectoryError('permission_denied', dirPath, error);
            }

            if (nodeError.code === 'EEXIST') {
                // Path exists but is a file, not a directory
                throw new DirectoryError('path_exists_file', dirPath, error);
            }

            if (nodeError.code === 'ENOENT') {
                // Invalid path component
                throw new DirectoryError('invalid_path', dirPath, error);
            }
        }

        throw new DirectoryError('unknown', dirPath, error instanceof Error ? error : undefined);
    }
}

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
export async function ensureParentDirectory(filePath: string): Promise<void> {
    const parentDir = dirname(filePath);
    await ensureDirectory(parentDir);
}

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
export async function ensureDirectories(dirPaths: string[]): Promise<void> {
    await Promise.all(dirPaths.map(dirPath => ensureDirectory(dirPath)));
}
