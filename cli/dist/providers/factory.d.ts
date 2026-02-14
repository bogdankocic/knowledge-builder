/**
 * Provider factory for Knowledge Builder CLI
 *
 * Creates and validates AI provider instances based on provider name.
 * Validates API keys before returning provider instances.
 */
import type { AIProvider, AIProviderName } from '../core/index.js';
/**
 * Validate that the API key for a provider is available
 * @param providerName - Name of the provider to validate
 * @returns true if API key is available
 * @throws Error if API key is not set
 */
export declare function validateApiKey(providerName: AIProviderName): boolean;
/**
 * Check if an API key is available for a provider
 * @param providerName - Name of the provider to check
 * @returns true if API key is available, false otherwise
 */
export declare function hasApiKey(providerName: AIProviderName): boolean;
/**
 * Get the environment variable name for a provider's API key
 * @param providerName - Name of the provider
 * @returns Environment variable name
 */
export declare function getApiKeyEnvVar(providerName: AIProviderName): string;
/**
 * Get a list of available providers (those with API keys set)
 * @returns Array of provider names with available API keys
 */
export declare function getAvailableProviders(): AIProviderName[];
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
export declare function getProvider(name: AIProviderName, options?: {
    apiKey?: string;
    model?: string;
}): AIProvider;
/**
 * Provider factory type for dependency injection
 */
export type ProviderFactory = typeof getProvider;
//# sourceMappingURL=factory.d.ts.map