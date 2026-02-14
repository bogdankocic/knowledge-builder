/**
 * Convention Detection Module
 *
 * Detects naming conventions, test patterns, and coding patterns
 * by analyzing existing files in the project.
 */
import type { ProjectConventions, NamingConventions } from '../index.js';
/**
 * Detect naming conventions
 */
export declare function detectNamingConventions(projectPath: string): Promise<NamingConventions>;
/**
 * Detect project conventions
 *
 * Analyzes existing files to determine naming conventions,
 * test patterns, and folder structure patterns.
 */
export declare function detectConventions(projectPath: string): Promise<ProjectConventions>;
//# sourceMappingURL=conventions.d.ts.map