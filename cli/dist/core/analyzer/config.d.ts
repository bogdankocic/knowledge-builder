/**
 * Existing Config Detection Module
 *
 * Detects existing AI coding assistant configurations in the project.
 */
import type { ExistingConfig } from '../index.js';
/**
 * Detect existing AI tool configurations
 *
 * Checks for configuration directories of various AI coding assistants.
 */
export declare function detectExistingConfig(projectPath: string): Promise<ExistingConfig>;
/**
 * Get list of configured tools
 *
 * Returns an array of tool names that have existing configurations.
 */
export declare function getConfiguredTools(projectPath: string): Promise<string[]>;
//# sourceMappingURL=config.d.ts.map