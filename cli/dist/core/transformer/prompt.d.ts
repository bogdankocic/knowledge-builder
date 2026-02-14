/**
 * Prompt builder for skill transformation
 *
 * Builds the transformation prompt that is sent to AI providers.
 * Includes generic skill content, target tool format, project context, and user context.
 */
import type { GenericSkill, Tool, ProjectAnalysis } from '../index.js';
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
export declare function buildTransformationPrompt(skill: GenericSkill, targetTool: Tool, projectContext: ProjectAnalysis, userContext?: string, options?: PromptBuilderOptions): string;
/**
 * System prompt for the transformation task
 */
export declare const TRANSFORMATION_SYSTEM_PROMPT = "You are an expert AI assistant that transforms generic, tool-agnostic AI skills into project-specific, tool-optimized configurations.\n\nYour transformations must:\n1. Be accurate and preserve the original skill's intent\n2. Use the project's actual tech stack, conventions, and patterns\n3. Follow the target tool's format requirements exactly\n4. Include practical, ready-to-use examples\n5. Be complete and require no further editing\n\nOutput only the transformed skill content with no additional commentary.";
//# sourceMappingURL=prompt.d.ts.map