/**
 * Claude (Anthropic) provider implementation for Knowledge Builder CLI
 *
 * Implements the AIProvider interface using the Anthropic SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */
import type { AIProvider, CompletionOptions } from '../core/index.js';
/**
 * Claude provider implementation
 */
export declare class ClaudeProvider implements AIProvider {
    readonly name = "claude";
    private client;
    private model;
    /**
     * Create a new Claude provider
     * @param apiKey - Anthropic API key (defaults to ANTHROPIC_API_KEY env var)
     * @param model - Model to use (defaults to claude-sonnet-4-20250514)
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
}
/**
 * Create a Claude provider instance
 * @param apiKey - Optional API key (defaults to ANTHROPIC_API_KEY env var)
 * @param model - Optional model (defaults to claude-sonnet-4-20250514)
 */
export declare function createClaudeProvider(apiKey?: string, model?: string): AIProvider;
//# sourceMappingURL=claude.d.ts.map