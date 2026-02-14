/**
 * Skill Loader - Main Entry Point
 *
 * Loads generic skills from the master repository.
 * Coordinates frontmatter parsing, reference loading, and script scanning.
 */
import { GenericSkill } from './index.js';
/**
 * Load a single skill from a skill directory
 *
 * @param skillPath - Path to the skill directory (containing SKILL.md)
 * @returns Complete GenericSkill object
 * @throws Error if SKILL.md not found or parsing fails
 */
export declare function loadSkill(skillPath: string): Promise<GenericSkill>;
/**
 * Load all skills from the master repository
 *
 * @param masterPath - Path to the master directory (containing skills/ subdirectory)
 * @returns Array of GenericSkill objects
 */
export declare function loadAllSkills(masterPath: string): Promise<GenericSkill[]>;
/**
 * List available skill names from the master repository
 *
 * @param masterPath - Path to the master directory
 * @returns Array of skill names (directory names)
 */
export declare function listAvailableSkills(masterPath: string): Promise<string[]>;
/**
 * Check if a skill exists at the given path
 *
 * @param skillPath - Path to check
 * @returns True if a valid skill exists at the path
 */
export declare function skillExists(skillPath: string): Promise<boolean>;
/**
 * Load skill metadata only (without references and scripts content)
 *
 * This is a lighter-weight option when you only need the skill's
 * basic metadata (name, description, targets).
 *
 * @param skillPath - Path to the skill directory
 * @returns GenericSkill with empty references and scripts arrays
 */
export declare function loadSkillMetadata(skillPath: string): Promise<Omit<GenericSkill, 'references' | 'scripts'>>;
//# sourceMappingURL=skill-loader.d.ts.map