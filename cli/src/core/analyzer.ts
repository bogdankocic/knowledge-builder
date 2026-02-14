/**
 * Project Analyzer
 * 
 * Main entry point for project analysis. Orchestrates all detection
 * modules to produce a complete ProjectAnalysis.
 */

import { detectTechStack } from './analyzer/tech-stack.js';
import { detectStructure, detectStructurePattern } from './analyzer/structure.js';
import { detectConventions } from './analyzer/conventions.js';
import { detectExistingConfig } from './analyzer/config.js';
import type { ProjectAnalysis, ProjectConventions } from './index.js';

// ============================================================================
// Main Analyzer Function
// ============================================================================

/**
 * Analyze a project and return complete analysis
 * 
 * This is the main entry point for project analysis. It orchestrates
 * all detection modules to produce a complete ProjectAnalysis object.
 * 
 * @param projectPath - Absolute path to the project root
 * @returns Complete project analysis
 * 
 * @example
 * ```typescript
 * const analysis = await analyzeProject('/path/to/project');
 * console.log(analysis.techStack.languages); // ['TypeScript']
 * console.log(analysis.techStack.frameworks); // ['React', 'Fastify']
 * ```
 */
export async function analyzeProject(projectPath: string): Promise<ProjectAnalysis> {
    // Run all detection in parallel for efficiency
    const [
        techStack,
        structure,
        conventions,
        existingConfig,
        folderStructure,
    ] = await Promise.all([
        detectTechStack(projectPath),
        detectStructure(projectPath),
        detectConventions(projectPath),
        detectExistingConfig(projectPath),
        detectStructurePattern(projectPath),
    ]);

    // Merge folder structure into conventions
    const finalConventions: ProjectConventions = {
        ...conventions,
        folderStructure: conventions.folderStructure || folderStructure,
    };

    return {
        techStack,
        structure,
        conventions: finalConventions,
        existingConfig,
    };
}

// Re-export sub-module functions for direct access
export { detectTechStack } from './analyzer/tech-stack.js';
export { detectStructure, detectStructurePattern } from './analyzer/structure.js';
export { detectConventions, detectNamingConventions } from './analyzer/conventions.js';
export { detectExistingConfig, getConfiguredTools } from './analyzer/config.js';