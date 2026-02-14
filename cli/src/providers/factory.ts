/**
 * Provider factory for Knowledge Builder CLI
 * 
 * Creates and validates AI provider instances based on provider name.
 * Validates API keys before returning provider instances.
 */

import type { AIProvider, AIProviderName } from '../core/index.js';
import { createOpenAIProvider } from './openai.js';
import { createClaudeProvider } from './claude.js';
import { createGeminiProvider } from './gemini.js';

/**
 * Environment variable names for each provider
 */
const ENV_VAR_MAP: Record<AIProviderName, string> = {
    openai: 'OPENAI_API_KEY',
    claude: 'ANTHROPIC_API_KEY',
    gemini: 'GEMINI_API_KEY',
};

/**
 * Validate that the API key for a provider is available
 * @param providerName - Name of the provider to validate
 * @returns true if API key is available
 * @throws Error if API key is not set
 */
export function validateApiKey(providerName: AIProviderName): boolean {
    const envVar = ENV_VAR_MAP[providerName];
    const apiKey = process.env[envVar];

    if (!apiKey) {
        throw new Error(
            `API key for ${providerName} is not set. ` +
            `Please set the ${envVar} environment variable.`
        );
    }

    return true;
}

/**
 * Check if an API key is available for a provider
 * @param providerName - Name of the provider to check
 * @returns true if API key is available, false otherwise
 */
export function hasApiKey(providerName: AIProviderName): boolean {
    const envVar = ENV_VAR_MAP[providerName];
    return !!process.env[envVar];
}

/**
 * Get the environment variable name for a provider's API key
 * @param providerName - Name of the provider
 * @returns Environment variable name
 */
export function getApiKeyEnvVar(providerName: AIProviderName): string {
    return ENV_VAR_MAP[providerName];
}

/**
 * Get a list of available providers (those with API keys set)
 * @returns Array of provider names with available API keys
 */
export function getAvailableProviders(): AIProviderName[] {
    const providers: AIProviderName[] = ['openai', 'claude', 'gemini'];
    return providers.filter(hasApiKey);
}

/**
 * Create an AI provider instance
 * 
 * @param name - Provider name ('openai', 'claude', or 'gemini')
 * @param options - Optional configuration
 * @param options.apiKey - Override API key (instead of environment variable)
 * @param options.model - Override model
 * @returns AIProvider instance
 * @throws Error if API key is not available
 */
export function getProvider(
    name: AIProviderName,
    options?: { apiKey?: string; model?: string }
): AIProvider {
    // Validate API key unless explicitly provided
    if (!options?.apiKey) {
        validateApiKey(name);
    }

    switch (name) {
        case 'openai':
            return createOpenAIProvider(options?.apiKey, options?.model);
        case 'claude':
            return createClaudeProvider(options?.apiKey, options?.model);
        case 'gemini':
            return createGeminiProvider(options?.apiKey, options?.model);
        default:
            throw new Error(`Unknown provider: ${name}`);
    }
}

/**
 * Provider factory type for dependency injection
 */
export type ProviderFactory = typeof getProvider;
