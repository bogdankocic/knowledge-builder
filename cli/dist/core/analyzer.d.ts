/**
 * Project Analyzer
 *
 * Main entry point for project analysis. Orchestrates all detection
 * modules to produce a complete ProjectAnalysis.
 */
import type { ProjectAnalysis } from './index.js';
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
export declare function analyzeProject(projectPath: string): Promise<ProjectAnalysis>;
export { detectTechStack } from './analyzer/tech-stack.js';
export { detectStructure, detectStructurePattern } from './analyzer/structure.js';
export { detectConventions, detectNamingConventions } from './analyzer/conventions.js';
export { detectExistingConfig, getConfiguredTools } from './analyzer/config.js';
//# sourceMappingURL=analyzer.d.ts.map