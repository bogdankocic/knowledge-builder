/**
 * Transformer barrel export for Knowledge Builder CLI
 * 
 * Exports all transformer-related functions and types.
 */

// Main transformer functions
export {
    transformSkill,
    transformSkillWithChunks,
    transformSkills,
    canTransform,
    getValidTargetTools,
} from '../transformer.js';

// Types
export type {
    TransformOptions,
    StreamingTransformResult,
} from '../transformer.js';

// Prompt builder
export {
    buildTransformationPrompt,
    TRANSFORMATION_SYSTEM_PROMPT,
} from './prompt.js';

export type {
    PromptBuilderOptions,
} from './prompt.js';
