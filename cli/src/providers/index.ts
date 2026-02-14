/**
 * Providers barrel export for Knowledge Builder CLI
 * 
 * Exports all AI provider implementations and the factory function.
 */

// Provider implementations
export { OpenAIProvider, createOpenAIProvider } from './openai.js';
export { ClaudeProvider, createClaudeProvider } from './claude.js';
export { GeminiProvider, createGeminiProvider } from './gemini.js';

// Factory and utilities
export {
    getProvider,
    validateApiKey,
    hasApiKey,
    getApiKeyEnvVar,
    getAvailableProviders,
    type ProviderFactory,
} from './factory.js';

// Re-export types from core
export type { AIProvider, AIProviderName, CompletionOptions } from '../core/index.js';
