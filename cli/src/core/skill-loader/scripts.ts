/**
 * Script Scanner for Skill Scripts
 * 
 * Scans a skill's scripts/ subdirectory for JavaScript files.
 * Returns Script objects with name and path (content NOT loaded).
 */

import { readdir, stat } from 'fs/promises';
import { join } from 'path';
import { Script } from '../index.js';

/**
 * Scan for script files in a skill's scripts directory
 * 
 * @param skillPath - Path to the skill directory (containing SKILL.md)
 * @returns Array of Script objects with name and path (no content)
 */
export async function scanScripts(skillPath: string): Promise<Script[]> {
    const scriptsDir = join(skillPath, 'scripts');
    const scripts: Script[] = [];

    // Check if scripts directory exists
    try {
        const dirStat = await stat(scriptsDir);
        if (!dirStat.isDirectory()) {
            return scripts;
        }
    } catch {
        // Directory doesn't exist, return empty array
        return scripts;
    }

    // Read directory contents
    let entries: string[];
    try {
        entries = await readdir(scriptsDir);
    } catch {
        return scripts;
    }

    // Process each file
    for (const entry of entries) {
        const filePath = join(scriptsDir, entry);

        try {
            const fileStat = await stat(filePath);

            // Only process files (not directories)
            if (!fileStat.isFile()) {
                continue;
            }

            // Only process JavaScript files
            if (!entry.endsWith('.js')) {
                continue;
            }

            scripts.push({
                name: entry,
                path: filePath
                // Note: content is intentionally NOT loaded here
            });
        } catch {
            // Skip files that can't be accessed
            continue;
        }
    }

    return scripts;
}

/**
 * Check if a skill has any scripts
 * 
 * @param skillPath - Path to the skill directory
 * @returns True if the skill has at least one script
 */
export async function hasScripts(skillPath: string): Promise<boolean> {
    const scripts = await scanScripts(skillPath);
    return scripts.length > 0;
}

/**
 * Get the count of scripts in a skill
 * 
 * @param skillPath - Path to the skill directory
 * @returns Number of scripts found
 */
export async function countScripts(skillPath: string): Promise<number> {
    const scripts = await scanScripts(skillPath);
    return scripts.length;
}
