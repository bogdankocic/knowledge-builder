/**
 * Script Scanner for Skill Scripts
 *
 * Scans a skill's scripts/ subdirectory for JavaScript files.
 * Returns Script objects with name and path (content NOT loaded).
 */
import { Script } from '../index.js';
/**
 * Scan for script files in a skill's scripts directory
 *
 * @param skillPath - Path to the skill directory (containing SKILL.md)
 * @returns Array of Script objects with name and path (no content)
 */
export declare function scanScripts(skillPath: string): Promise<Script[]>;
/**
 * Check if a skill has any scripts
 *
 * @param skillPath - Path to the skill directory
 * @returns True if the skill has at least one script
 */
export declare function hasScripts(skillPath: string): Promise<boolean>;
/**
 * Get the count of scripts in a skill
 *
 * @param skillPath - Path to the skill directory
 * @returns Number of scripts found
 */
export declare function countScripts(skillPath: string): Promise<number>;
//# sourceMappingURL=scripts.d.ts.map