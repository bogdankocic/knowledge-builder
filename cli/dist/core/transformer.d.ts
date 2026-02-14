/**
 * Skill transformer for Knowledge Builder CLI
 *
 * Transforms generic skills into project-specific skills using AI providers.
 * Supports both streaming and buffered completion modes.
 */
import type { AIProvider, AIProviderName, GenericSkill, Tool, ProjectAnalysis, TransformedSkill, CompletionOptions } from './index.js';
import { type PromptBuilderOptions } from './transformer/prompt.js';
/**
 * Options for skill transformation
 */
export interface TransformOptions {
    /** AI provider instance to use (overrides providerName) */
    provider?: AIProvider;
    /** AI provider name (used if provider not provided) */
    providerName?: AIProviderName;
    /** Enable streaming mode (default: false) */
    stream?: boolean;
    /** Callback for streaming chunks */
    onChunk?: (chunk: string) => void;
    /** Completion options (temperature, maxTokens, etc.) */
    completionOptions?: CompletionOptions;
    /** Prompt builder options */
    promptOptions?: PromptBuilderOptions;
}
/**
 * Result of a streaming transformation
 */
export interface StreamingTransformResult {
    /** The transformed skill */
    skill: TransformedSkill;
    /** All chunks received during streaming */
    chunks: string[];
}
/**
 * Transform a generic skill into a project-specific skill
 *
 * @param skill - The generic skill to transform
 * @param targetTool - The target tool to transform for
 * @param projectContext - Project analysis context
 * @param userContext - Optional additional user context
 * @param options - Transformation options
 * @returns The transformed skill
 * @throws Error if transformation fails
 */
export declare function transformSkill(skill: GenericSkill, targetTool: Tool, projectContext: ProjectAnalysis, userContext?: string, options?: TransformOptions): Promise<TransformedSkill>;
/**
 * Transform a skill with streaming and return chunks
 *
 * @param skill - The generic skill to transform
 * @param targetTool - The target tool to transform for
 * @param projectContext - Project analysis context
 * @param userContext - Optional additional user context
 * @param options - Transformation options
 * @returns The transformed skill and all chunks
 */
export declare function transformSkillWithChunks(skill: GenericSkill, targetTool: Tool, projectContext: ProjectAnalysis, userContext?: string, options?: Omit<TransformOptions, 'stream' | 'onChunk'>): Promise<StreamingTransformResult>;
/**
 * Transform multiple skills for multiple tools
 *
 * @param skills - Array of generic skills to transform
 * @param tools - Array of target tools
 * @param projectContext - Project analysis context
 * @param userContext - Optional additional user context
 * @param options - Transformation options
 * @returns Array of transformed skills
 */
export declare function transformSkills(skills: GenericSkill[], tools: Tool[], projectContext: ProjectAnalysis, userContext?: string, options?: TransformOptions): Promise<TransformedSkill[]>;
/**
 * Validate that a skill can be transformed for a target tool
 *
 * @param skill - The skill to validate
 * @param targetTool - The target tool
 * @returns true if the skill can be transformed for the tool
 */
export declare function canTransform(skill: GenericSkill, targetTool: Tool): boolean;
/**
 * Get the list of valid target tools for a skill
 *
 * @param skill - The skill to check
 * @param requestedTools - The tools requested by the user
 * @returns Array of valid target tools (intersection of skill targets and requested tools)
 */
export declare function getValidTargetTools(skill: GenericSkill, requestedTools: Tool[]): Tool[];
export { buildTransformationPrompt, TRANSFORMATION_SYSTEM_PROMPT } from './transformer/prompt.js';
export type { PromptBuilderOptions } from './transformer/prompt.js';
//# sourceMappingURL=transformer.d.ts.map