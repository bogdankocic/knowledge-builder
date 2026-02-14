/**
 * OpenAI provider implementation for Knowledge Builder CLI
 *
 * Implements the AIProvider interface using the OpenAI SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */
import type { AIProvider, CompletionOptions } from '../core/index.js';
/**
 * OpenAI provider implementation
 */
export declare class OpenAIProvider implements AIProvider {
    readonly name = "openai";
    private client;
    private model;
    /**
     * Create a new OpenAI provider
     * @param apiKey - OpenAI API key (defaults to OPENAI_API_KEY env var)
     * @param model - Model to use (defaults to gpt-4o-mini)
     */
    constructor(apiKey?: string, model?: string);
    /**
     * Complete a prompt with buffered response
     * Implements retry logic with exponential backoff for rate limits
     */
    complete(prompt: string, options?: CompletionOptions): Promise<string>;
    /**
     * Complete a prompt with streaming response
     * Implements retry logic with exponential backoff for rate limits
     */
    streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string>;
    /**
     * Build messages array for the OpenAI API
     */
    private buildMessages;
}
/**
 * Create an OpenAI provider instance
 * @param apiKey - Optional API key (defaults to OPENAI_API_KEY env var)
 * @param model - Optional model (defaults to gpt-4o-mini)
 */
export declare function createOpenAIProvider(apiKey?: string, model?: string): AIProvider;
//# sourceMappingURL=openai.d.ts.map