/**
 * Gemini (Google) provider implementation for Knowledge Builder CLI
 *
 * Implements the AIProvider interface using the Google Generative AI SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */
import type { AIProvider, CompletionOptions } from '../core/index.js';
/**
 * Gemini provider implementation
 */
export declare class GeminiProvider implements AIProvider {
    readonly name = "gemini";
    private model;
    /**
     * Create a new Gemini provider
     * @param apiKey - Google API key (defaults to GEMINI_API_KEY env var)
     * @param modelName - Model to use (defaults to gemini-1.5-flash)
     */
    constructor(apiKey?: string, modelName?: string);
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
}
/**
 * Create a Gemini provider instance
 * @param apiKey - Optional API key (defaults to GEMINI_API_KEY env var)
 * @param model - Optional model (defaults to gemini-1.5-flash)
 */
export declare function createGeminiProvider(apiKey?: string, model?: string): AIProvider;
//# sourceMappingURL=gemini.d.ts.map