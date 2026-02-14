/**
 * Structure Detection Module
 *
 * Detects project structure including source directories, test directories,
 * config files, and folder structure patterns.
 */
import type { ProjectStructure } from '../index.js';
/**
 * Detect project structure
 *
 * Analyzes the project directory to find source directories, test directories,
 * config files, and folder structure patterns.
 */
export declare function detectStructure(projectPath: string): Promise<ProjectStructure>;
/**
 * Detect folder structure pattern
 *
 * This is a separate function as it may be called independently
 * and requires more complex analysis.
 */
export declare function detectStructurePattern(projectPath: string): Promise<string | null>;
//# sourceMappingURL=structure.d.ts.map