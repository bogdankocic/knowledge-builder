/**
 * Reference Loader for Skill References
 *
 * Loads all reference files from a skill's references/ subdirectory.
 * Returns Reference objects with name, path, and content.
 */
import { Reference } from '../index.js';
/**
 * Load all reference files from a skill's references directory
 *
 * @param skillPath - Path to the skill directory (containing SKILL.md)
 * @returns Array of Reference objects with content loaded
 */
export declare function loadReferences(skillPath: string): Promise<Reference[]>;
/**
 * List available reference files without loading their content
 *
 * @param skillPath - Path to the skill directory
 * @returns Array of Reference objects with name and path (no content)
 */
export declare function listReferences(skillPath: string): Promise<Reference[]>;
/**
 * Load a single reference file by name
 *
 * @param skillPath - Path to the skill directory
 * @param referenceName - Name of the reference file (e.g., "unit-testing.md")
 * @returns Reference object with content, or null if not found
 */
export declare function loadReference(skillPath: string, referenceName: string): Promise<Reference | null>;
//# sourceMappingURL=references.d.ts.map