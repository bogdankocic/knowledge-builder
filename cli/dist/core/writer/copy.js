/**
 * Script copying utilities for Knowledge Builder CLI
 *
 * Provides functions for copying scripts from master/ to target directories.
 * Scripts are copied as-is (not transformed) and preserve executable permissions.
 */
import { copyFile, stat, chmod, access, readFile, writeFile } from 'fs/promises';
import { join, basename } from 'path';
import { constants } from 'fs';
import { ensureDirectory } from './directory.js';
import { backupFile, fileExists } from './backup.js';
/**
 * Check if a file is executable
 */
async function isExecutable(filePath) {
    try {
        await access(filePath, constants.X_OK);
        return true;
    }
    catch {
        return false;
    }
}
/**
 * Get file mode (permissions)
 */
async function getFileMode(filePath) {
    const stats = await stat(filePath);
    return stats.mode;
}
/**
 * Copy a single script to a destination
 *
 * @param script - Script to copy
 * @param destDir - Destination directory
 * @param options - Copy options
 * @returns Copy result for this script
 */
export async function copyScript(script, destDir, options = {}) {
    const destPath = join(destDir, script.name);
    const result = {
        source: script.path,
        destination: destPath,
        success: false,
        skipped: false
    };
    try {
        // Check if destination already exists
        const exists = await fileExists(destPath);
        if (exists && !options.overwrite) {
            result.skipped = true;
            result.success = true; // Not an error, just skipped
            return result;
        }
        // Dry run - don't actually copy
        if (options.dryRun) {
            result.success = true;
            return result;
        }
        // Create directory if needed
        if (options.createDirs) {
            await ensureDirectory(destDir);
        }
        // Backup existing file if requested
        if (exists && options.backupExisting) {
            const backup = await backupFile(destPath);
            if (backup) {
                result.backupPath = backup;
            }
        }
        // Copy the script
        if (script.content) {
            // Use content if provided
            await writeFile(destPath, script.content, 'utf-8');
        }
        else {
            // Copy from source path
            await copyFile(script.path, destPath);
        }
        // Preserve executable permission
        const sourcePath = script.path;
        if (await isExecutable(sourcePath)) {
            const mode = await getFileMode(sourcePath);
            await chmod(destPath, mode);
        }
        result.success = true;
    }
    catch (error) {
        result.error = error instanceof Error ? error.message : 'Unknown error';
    }
    return result;
}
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
export async function copyScripts(scripts, destDir, options = {}) {
    const startTime = Date.now();
    const files = [];
    // Process scripts sequentially to avoid race conditions
    for (const script of scripts) {
        const result = await copyScript(script, destDir, options);
        files.push(result);
    }
    const copied = files.filter(f => f.success && !f.skipped).length;
    const skipped = files.filter(f => f.skipped).length;
    const failed = files.filter(f => !f.success).length;
    return {
        files,
        copied,
        skipped,
        failed,
        duration: Date.now() - startTime
    };
}
/**
 * Copy scripts to multiple destination directories
 *
 * @param scripts - Array of scripts to copy
 * @param destDirs - Array of destination directories
 * @param options - Copy options
 * @returns Array of copy results, one per destination
 */
export async function copyScriptsToMany(scripts, destDirs, options = {}) {
    const results = [];
    for (const destDir of destDirs) {
        const result = await copyScripts(scripts, destDir, options);
        results.push(result);
    }
    return results;
}
/**
 * Read script content from disk
 *
 * @param scriptPath - Path to the script file
 * @returns Script object with content loaded
 */
export async function readScriptContent(scriptPath) {
    const content = await readFile(scriptPath, 'utf-8');
    const name = basename(scriptPath);
    return {
        name,
        path: scriptPath,
        content
    };
}
/**
 * Load scripts with their content
 *
 * @param scripts - Array of scripts (may not have content loaded)
 * @returns Array of scripts with content loaded
 */
export async function loadScriptContents(scripts) {
    return Promise.all(scripts.map(async (script) => {
        if (script.content) {
            return script;
        }
        return readScriptContent(script.path);
    }));
}
//# sourceMappingURL=copy.js.map