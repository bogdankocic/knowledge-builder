/**
 * Reference Loader for Skill References
 * 
 * Loads all reference files from a skill's references/ subdirectory.
 * Returns Reference objects with name, path, and content.
 */

import { readdir, readFile, stat } from 'fs/promises';
import { join, basename } from 'path';
import { Reference } from '../index.js';

/**
 * Load all reference files from a skill's references directory
 * 
 * @param skillPath - Path to the skill directory (containing SKILL.md)
 * @returns Array of Reference objects with content loaded
 */
export async function loadReferences(skillPath: string): Promise<Reference[]> {
    const referencesDir = join(skillPath, 'references');
    const references: Reference[] = [];

    // Check if references directory exists
    try {
        const dirStat = await stat(referencesDir);
        if (!dirStat.isDirectory()) {
            return references;
        }
    } catch {
        // Directory doesn't exist, return empty array
        return references;
    }

    // Read directory contents
    let entries: string[];
    try {
        entries = await readdir(referencesDir);
    } catch {
        return references;
    }

    // Process each file
    for (const entry of entries) {
        const filePath = join(referencesDir, entry);

        try {
            const fileStat = await stat(filePath);

            // Only process files (not directories)
            if (!fileStat.isFile()) {
                continue;
            }

            // Only process markdown files
            if (!entry.endsWith('.md')) {
                continue;
            }

            // Read file content
            const content = await readFile(filePath, 'utf-8');

            references.push({
                name: entry,
                path: filePath,
                content
            });
        } catch {
            // Skip files that can't be read
            continue;
        }
    }

    return references;
}

/**
 * List available reference files without loading their content
 * 
 * @param skillPath - Path to the skill directory
 * @returns Array of Reference objects with name and path (no content)
 */
export async function listReferences(skillPath: string): Promise<Reference[]> {
    const referencesDir = join(skillPath, 'references');
    const references: Reference[] = [];

    // Check if references directory exists
    try {
        const dirStat = await stat(referencesDir);
        if (!dirStat.isDirectory()) {
            return references;
        }
    } catch {
        return references;
    }

    // Read directory contents
    let entries: string[];
    try {
        entries = await readdir(referencesDir);
    } catch {
        return references;
    }

    // Process each entry
    for (const entry of entries) {
        const filePath = join(referencesDir, entry);

        try {
            const fileStat = await stat(filePath);

            if (!fileStat.isFile() || !entry.endsWith('.md')) {
                continue;
            }

            references.push({
                name: entry,
                path: filePath
            });
        } catch {
            continue;
        }
    }

    return references;
}

/**
 * Load a single reference file by name
 * 
 * @param skillPath - Path to the skill directory
 * @param referenceName - Name of the reference file (e.g., "unit-testing.md")
 * @returns Reference object with content, or null if not found
 */
export async function loadReference(
    skillPath: string,
    referenceName: string
): Promise<Reference | null> {
    const filePath = join(skillPath, 'references', referenceName);

    try {
        const fileStat = await stat(filePath);

        if (!fileStat.isFile()) {
            return null;
        }

        const content = await readFile(filePath, 'utf-8');

        return {
            name: referenceName,
            path: filePath,
            content
        };
    } catch {
        return null;
    }
}
