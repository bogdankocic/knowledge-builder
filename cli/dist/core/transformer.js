/**
 * Skill transformer for Knowledge Builder CLI
 *
 * Transforms generic skills into project-specific skills using AI providers.
 * Supports both streaming and buffered completion modes.
 */
import { getProvider } from '../providers/index.js';
import { buildTransformationPrompt, TRANSFORMATION_SYSTEM_PROMPT } from './transformer/prompt.js';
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
export async function transformSkill(skill, targetTool, projectContext, userContext, options) {
    // Get the AI provider
    const provider = options?.provider ?? getProvider(options?.providerName ?? 'openai');
    // Build the transformation prompt
    const prompt = buildTransformationPrompt(skill, targetTool, projectContext, userContext, options?.promptOptions);
    // Set up completion options with system prompt
    const completionOptions = {
        temperature: options?.completionOptions?.temperature ?? 0.7,
        maxTokens: options?.completionOptions?.maxTokens ?? 8192,
        systemPrompt: TRANSFORMATION_SYSTEM_PROMPT,
        ...options?.completionOptions,
    };
    // Transform using the AI provider
    let transformedContent;
    if (options?.stream && options.onChunk) {
        // Streaming mode with callback
        const chunks = [];
        for await (const chunk of provider.streamCompletion(prompt, completionOptions)) {
            chunks.push(chunk);
            options.onChunk(chunk);
        }
        transformedContent = chunks.join('');
    }
    else if (options?.stream) {
        // Streaming mode without callback
        const chunks = [];
        for await (const chunk of provider.streamCompletion(prompt, completionOptions)) {
            chunks.push(chunk);
        }
        transformedContent = chunks.join('');
    }
    else {
        // Buffered mode (default)
        transformedContent = await provider.complete(prompt, completionOptions);
    }
    // Return the transformed skill
    return {
        name: skill.name,
        targetTool,
        content: transformedContent,
        references: skill.references, // References are copied as-is
        scripts: skill.scripts, // Scripts are copied as-is
    };
}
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
export async function transformSkillWithChunks(skill, targetTool, projectContext, userContext, options) {
    const chunks = [];
    const transformedSkill = await transformSkill(skill, targetTool, projectContext, userContext, {
        ...options,
        stream: true,
        onChunk: (chunk) => chunks.push(chunk),
    });
    return {
        skill: transformedSkill,
        chunks,
    };
}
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
export async function transformSkills(skills, tools, projectContext, userContext, options) {
    const results = [];
    for (const skill of skills) {
        // Filter tools that this skill targets
        const targetTools = tools.filter(tool => skill.targets.includes(tool));
        for (const targetTool of targetTools) {
            const transformed = await transformSkill(skill, targetTool, projectContext, userContext, options);
            results.push(transformed);
        }
    }
    return results;
}
/**
 * Validate that a skill can be transformed for a target tool
 *
 * @param skill - The skill to validate
 * @param targetTool - The target tool
 * @returns true if the skill can be transformed for the tool
 */
export function canTransform(skill, targetTool) {
    return skill.targets.includes(targetTool);
}
/**
 * Get the list of valid target tools for a skill
 *
 * @param skill - The skill to check
 * @param requestedTools - The tools requested by the user
 * @returns Array of valid target tools (intersection of skill targets and requested tools)
 */
export function getValidTargetTools(skill, requestedTools) {
    return requestedTools.filter(tool => skill.targets.includes(tool));
}
// Re-export types and functions from the transformer module
export { buildTransformationPrompt, TRANSFORMATION_SYSTEM_PROMPT } from './transformer/prompt.js';
//# sourceMappingURL=transformer.js.map