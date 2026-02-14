/**
 * Tech Stack Detection Module
 *
 * Detects languages, frameworks, databases, and tools from project files.
 * Uses native fs/promises for file operations.
 */
import type { TechStack } from '../index.js';
/**
 * Detect tech stack from a project
 *
 * Analyzes package.json, requirements.txt, pyproject.toml, and go.mod
 * to determine the project's technology stack.
 */
export declare function detectTechStack(projectPath: string): Promise<TechStack>;
//# sourceMappingURL=tech-stack.d.ts.map