/**
 * Skill Loader - Main Entry Point
 * 
 * Loads generic skills from the master repository.
 * Coordinates frontmatter parsing, reference loading, and script scanning.
 */

import { readdir, readFile, stat } from 'fs/promises';
import { join, basename } from 'path';
import { GenericSkill, Tool } from './index.js';
import { parseFrontmatter, loadReferences, scanScripts } from './skill-loader/index.js';

/**
 * Load a single skill from a skill directory
 * 
 * @param skillPath - Path to the skill directory (containing SKILL.md)
 * @returns Complete GenericSkill object
 * @throws Error if SKILL.md not found or parsing fails
 */
export async function loadSkill(skillPath: string): Promise<GenericSkill> {
    // Read SKILL.md file
    const skillFilePath = join(skillPath, 'SKILL.md');

    let content: string;
    try {
        content = await readFile(skillFilePath, 'utf-8');
    } catch (error) {
        throw new Error(
            `Failed to read SKILL.md at ${skillPath}: ${error instanceof Error ? error.message : 'Unknown error'
            }`
        );
    }

    // Parse frontmatter
    const parseResult = parseFrontmatter(content);
    if (!parseResult.success || !parseResult.data) {
        throw new Error(
            `Failed to parse frontmatter in ${skillFilePath}: ${parseResult.error}`
        );
    }

    const { name, description, targets, content: bodyContent } = parseResult.data;

    // Load references and scripts in parallel
    const [references, scripts] = await Promise.all([
        loadReferences(skillPath),
        scanScripts(skillPath)
    ]);

    return {
        name,
        description,
        targets,
        content: bodyContent,
        references,
        scripts
    };
}

/**
 * Load all skills from the master repository
 * 
 * @param masterPath - Path to the master directory (containing skills/ subdirectory)
 * @returns Array of GenericSkill objects
 */
export async function loadAllSkills(masterPath: string): Promise<GenericSkill[]> {
    const skillsDir = join(masterPath, 'skills');
    const skills: GenericSkill[] = [];

    // Check if skills directory exists
    try {
        const dirStat = await stat(skillsDir);
        if (!dirStat.isDirectory()) {
            return skills;
        }
    } catch {
        return skills;
    }

    // Read skill directories
    let entries: string[];
    try {
        entries = await readdir(skillsDir);
    } catch {
        return skills;
    }

    // Load each skill
    for (const entry of entries) {
        const skillPath = join(skillsDir, entry);

        try {
            const skillStat = await stat(skillPath);
            if (!skillStat.isDirectory()) {
                continue;
            }

            const skill = await loadSkill(skillPath);
            skills.push(skill);
        } catch (error) {
            // Log warning but continue loading other skills
            console.warn(
                `Warning: Failed to load skill at ${skillPath}: ${error instanceof Error ? error.message : 'Unknown error'
                }`
            );
        }
    }

    return skills;
}

/**
 * List available skill names from the master repository
 * 
 * @param masterPath - Path to the master directory
 * @returns Array of skill names (directory names)
 */
export async function listAvailableSkills(masterPath: string): Promise<string[]> {
    const skillsDir = join(masterPath, 'skills');
    const skillNames: string[] = [];

    // Check if skills directory exists
    try {
        const dirStat = await stat(skillsDir);
        if (!dirStat.isDirectory()) {
            return skillNames;
        }
    } catch {
        return skillNames;
    }

    // Read skill directories
    let entries: string[];
    try {
        entries = await readdir(skillsDir);
    } catch {
        return skillNames;
    }

    // Check each entry for a valid SKILL.md
    for (const entry of entries) {
        const skillPath = join(skillsDir, entry);
        const skillFilePath = join(skillPath, 'SKILL.md');

        try {
            const [dirStat, fileStat] = await Promise.all([
                stat(skillPath),
                stat(skillFilePath)
            ]);

            if (dirStat.isDirectory() && fileStat.isFile()) {
                skillNames.push(entry);
            }
        } catch {
            // Skip entries without valid SKILL.md
            continue;
        }
    }

    return skillNames;
}

/**
 * Check if a skill exists at the given path
 * 
 * @param skillPath - Path to check
 * @returns True if a valid skill exists at the path
 */
export async function skillExists(skillPath: string): Promise<boolean> {
    const skillFilePath = join(skillPath, 'SKILL.md');

    try {
        const fileStat = await stat(skillFilePath);
        return fileStat.isFile();
    } catch {
        return false;
    }
}

/**
 * Load skill metadata only (without references and scripts content)
 * 
 * This is a lighter-weight option when you only need the skill's
 * basic metadata (name, description, targets).
 * 
 * @param skillPath - Path to the skill directory
 * @returns GenericSkill with empty references and scripts arrays
 */
export async function loadSkillMetadata(skillPath: string): Promise<Omit<GenericSkill, 'references' | 'scripts'>> {
    const skillFilePath = join(skillPath, 'SKILL.md');

    let content: string;
    try {
        content = await readFile(skillFilePath, 'utf-8');
    } catch (error) {
        throw new Error(
            `Failed to read SKILL.md at ${skillPath}: ${error instanceof Error ? error.message : 'Unknown error'
            }`
        );
    }

    const parseResult = parseFrontmatter(content);
    if (!parseResult.success || !parseResult.data) {
        throw new Error(
            `Failed to parse frontmatter in ${skillFilePath}: ${parseResult.error}`
        );
    }

    const { name, description, targets, content: bodyContent } = parseResult.data;

    return {
        name,
        description,
        targets,
        content: bodyContent
    };
}
