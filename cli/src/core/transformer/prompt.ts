/**
 * Prompt builder for skill transformation
 * 
 * Builds the transformation prompt that is sent to AI providers.
 * Includes generic skill content, target tool format, project context, and user context.
 */

import type { GenericSkill, Tool, ProjectAnalysis, TechStack, ProjectStructure, ProjectConventions } from '../index.js';

/**
 * Tool format specifications for each supported tool
 */
const TOOL_FORMAT_SPECS: Record<Tool, string> = {
    cursor: `Cursor Rules format:
- Output directory: .cursor/rules/
- File format: Markdown (.md) files
- Frontmatter: YAML frontmatter with 'description' field
- Example:
  ---
  description: Skill description here
  ---
  # Skill Title
  Content here...`,

    kilocode: `Kilocode Skills format:
- Output directory: .kilocode/skills/
- File format: SKILL.md with YAML frontmatter
- Frontmatter: 'name' and 'description' fields required
- Example:
  ---
  name: skill-name
  description: Skill description here
  ---
  # Skill Title
  Content here...`,

    'claude-code': `Claude Code format:
- Output directory: .claude/
- File format: CLAUDE.md (single file or per-skill files)
- No frontmatter required
- Plain markdown with clear section headers
- Example:
  # Skill Title
  Description and instructions...`,

    openclaw: `OpenClaw format:
- Output directory: .openclaw/
- File format: TBD (To be determined)
- Similar structure to other AI assistants`,

    antigravity: `Antigravity format:
- Output directory: .antigravity/
- File format: TBD (To be determined)
- Similar structure to other AI assistants`,
};

/**
 * Format tech stack for the prompt
 */
function formatTechStack(techStack: TechStack): string {
    const parts: string[] = [];

    if (techStack.languages.length > 0) {
        parts.push(`Languages: ${techStack.languages.join(', ')}`);
    }

    if (techStack.frameworks.length > 0) {
        parts.push(`Frameworks: ${techStack.frameworks.join(', ')}`);
    }

    if (techStack.databases.length > 0) {
        parts.push(`Databases: ${techStack.databases.join(', ')}`);
    }

    if (techStack.tools.length > 0) {
        parts.push(`Tools: ${techStack.tools.join(', ')}`);
    }

    return parts.length > 0 ? parts.join('\n') : 'Not detected';
}

/**
 * Format project structure for the prompt
 */
function formatStructure(structure: ProjectStructure): string {
    const parts: string[] = [];

    parts.push(`Root: ${structure.root}`);

    if (structure.srcDir) {
        parts.push(`Source Directory: ${structure.srcDir}`);
    }

    if (structure.testDir) {
        parts.push(`Test Directory: ${structure.testDir}`);
    }

    if (structure.configFiles.length > 0) {
        parts.push(`Config Files: ${structure.configFiles.join(', ')}`);
    }

    return parts.join('\n');
}

/**
 * Format conventions for the prompt
 */
function formatConventions(conventions: ProjectConventions): string {
    const parts: string[] = [];

    parts.push(`File Naming: ${conventions.naming.files}`);
    parts.push(`Variable Naming: ${conventions.naming.variables}`);
    parts.push(`Component Naming: ${conventions.naming.components}`);

    if (conventions.testPattern) {
        parts.push(`Test Pattern: ${conventions.testPattern}`);
    }

    if (conventions.folderStructure) {
        parts.push(`Folder Structure: ${conventions.folderStructure}`);
    }

    return parts.join('\n');
}

/**
 * Format references for the prompt
 */
function formatReferences(references: GenericSkill['references']): string {
    if (references.length === 0) {
        return 'None';
    }

    return references.map(ref => {
        let output = `- ${ref.name} (${ref.path})`;
        if (ref.content) {
            output += `\n\`\`\`\n${ref.content}\n\`\`\``;
        }
        return output;
    }).join('\n');
}

/**
 * Format scripts for the prompt
 */
function formatScripts(scripts: GenericSkill['scripts']): string {
    if (scripts.length === 0) {
        return 'None';
    }

    return scripts.map(script => {
        let output = `- ${script.name} (${script.path})`;
        if (script.content) {
            output += `\n\`\`\`\n${script.content}\n\`\`\``;
        }
        return output;
    }).join('\n');
}

/**
 * Options for building the transformation prompt
 */
export interface PromptBuilderOptions {
    /** Include references content in the prompt */
    includeReferences?: boolean;
    /** Include scripts content in the prompt */
    includeScripts?: boolean;
}

/**
 * Build the transformation prompt
 * 
 * @param skill - The generic skill to transform
 * @param targetTool - The target tool to transform for
 * @param projectContext - Project analysis context
 * @param userContext - Optional additional user context
 * @param options - Prompt builder options
 * @returns The complete transformation prompt
 */
export function buildTransformationPrompt(
    skill: GenericSkill,
    targetTool: Tool,
    projectContext: ProjectAnalysis,
    userContext?: string,
    options?: PromptBuilderOptions
): string {
    const toolFormatSpec = TOOL_FORMAT_SPECS[targetTool];
    const includeRefs = options?.includeReferences ?? true;
    const includeScr = options?.includeScripts ?? true;

    return `You are transforming a generic AI skill into a project-specific skill.

## Generic Skill
Name: ${skill.name}
Description: ${skill.description}
Target Tools: ${skill.targets.join(', ')}

### Skill Content
${skill.content}

${includeRefs && skill.references.length > 0 ? `### References
${formatReferences(skill.references)}

` : ''}${includeScr && skill.scripts.length > 0 ? `### Scripts
${formatScripts(skill.scripts)}

` : ''}## Target Tool
${targetTool} 

### Format Specification
${toolFormatSpec}

## Project Context

### Tech Stack
${formatTechStack(projectContext.techStack)}

### Structure
${formatStructure(projectContext.structure)}

### Conventions
${formatConventions(projectContext.conventions)}

${userContext ? `## Additional Context
${userContext}

` : ''}## Task
Transform this generic skill into a project-specific skill for ${targetTool}.

Requirements:
1. Replace all generic placeholders with project-specific values based on the detected tech stack
2. Add relevant code examples using the project's detected languages and frameworks
3. Include project-specific patterns and conventions (naming, structure, etc.)
4. Format the output according to ${targetTool}'s requirements specified above
5. Preserve the core intent and functionality of the original skill
6. Make the skill immediately usable without further modification

Output only the complete skill file content, ready to be written to disk. Do not include any explanatory text before or after the skill content.`;
}

/**
 * System prompt for the transformation task
 */
export const TRANSFORMATION_SYSTEM_PROMPT = `You are an expert AI assistant that transforms generic, tool-agnostic AI skills into project-specific, tool-optimized configurations.

Your transformations must:
1. Be accurate and preserve the original skill's intent
2. Use the project's actual tech stack, conventions, and patterns
3. Follow the target tool's format requirements exactly
4. Include practical, ready-to-use examples
5. Be complete and require no further editing

Output only the transformed skill content with no additional commentary.`;
