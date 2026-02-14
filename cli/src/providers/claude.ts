/**
 * Claude (Anthropic) provider implementation for Knowledge Builder CLI
 * 
 * Implements the AIProvider interface using the Anthropic SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */

import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider, CompletionOptions } from '../core/index.js';

/**
 * Default model for Claude completions
 */
const DEFAULT_MODEL = 'claude-sonnet-4-20250514';

/**
 * Maximum number of retries for rate limit errors
 */
const MAX_RETRIES = 3;

/**
 * Base delay for exponential backoff (in milliseconds)
 */
const BASE_DELAY_MS = 1000;

/**
 * Calculate delay for exponential backoff
 */
function calculateDelay(attempt: number): number {
    return BASE_DELAY_MS * Math.pow(2, attempt);
}

/**
 * Sleep for a given number of milliseconds
 */
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if an error is a rate limit error (429) or server error (5xx)
 */
function isRetryableError(error: unknown): boolean {
    if (error instanceof Anthropic.APIError) {
        return error.status === 429 || (error.status !== null && error.status >= 500);
    }
    return false;
}

/**
 * Claude provider implementation
 */
export class ClaudeProvider implements AIProvider {
    readonly name = 'claude';
    private client: Anthropic;
    private model: string;

    /**
     * Create a new Claude provider
     * @param apiKey - Anthropic API key (defaults to ANTHROPIC_API_KEY env var)
     * @param model - Model to use (defaults to claude-sonnet-4-20250514)
     */
    constructor(apiKey?: string, model?: string) {
        const key = apiKey ?? process.env.ANTHROPIC_API_KEY;
        if (!key) {
            throw new Error('Anthropic API key is required. Set ANTHROPIC_API_KEY environment variable or pass apiKey parameter.');
        }

        this.client = new Anthropic({ apiKey: key });
        this.model = model ?? DEFAULT_MODEL;
    }

    /**
     * Complete a prompt with buffered response
     * Implements retry logic with exponential backoff for rate limits
     */
    async complete(prompt: string, options?: CompletionOptions): Promise<string> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                // Build the request - only include system if provided
                const request: Anthropic.Messages.MessageCreateParams = {
                    model: this.model,
                    max_tokens: options?.maxTokens ?? 4096,
                    messages: [
                        { role: 'user', content: prompt }
                    ],
                };

                if (options?.systemPrompt) {
                    request.system = options.systemPrompt;
                }

                const response = await this.client.messages.create(request);

                // Extract text content from the response
                const textBlock = response.content.find(block => block.type === 'text');
                if (!textBlock || textBlock.type !== 'text') {
                    throw new Error('Claude returned empty or non-text response');
                }

                return textBlock.text;
            } catch (error) {
                lastError = error instanceof Error ? error : new Error(String(error));

                if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
                    const delay = calculateDelay(attempt);
                    await sleep(delay);
                    continue;
                }

                throw error;
            }
        }

        throw lastError ?? new Error('Claude completion failed after retries');
    }

    /**
     * Complete a prompt with streaming response
     * Implements retry logic with exponential backoff for rate limits
     */
    async *streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                // Build the request - only include system if provided
                const request: Anthropic.Messages.MessageCreateParams = {
                    model: this.model,
                    max_tokens: options?.maxTokens ?? 4096,
                    messages: [
                        { role: 'user', content: prompt }
                    ],
                };

                if (options?.systemPrompt) {
                    request.system = options.systemPrompt;
                }

                const stream = this.client.messages.stream(request);

                for await (const event of stream) {
                    // Yield text delta events
                    if (
                        event.type === 'content_block_delta' &&
                        event.delta.type === 'text_delta'
                    ) {
                        yield event.delta.text;
                    }
                }

                return; // Successfully completed
            } catch (error) {
                lastError = error instanceof Error ? error : new Error(String(error));

                if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
                    const delay = calculateDelay(attempt);
                    await sleep(delay);
                    continue;
                }

                throw error;
            }
        }

        throw lastError ?? new Error('Claude streaming completion failed after retries');
    }
}

/**
 * Create a Claude provider instance
 * @param apiKey - Optional API key (defaults to ANTHROPIC_API_KEY env var)
 * @param model - Optional model (defaults to claude-sonnet-4-20250514)
 */
export function createClaudeProvider(apiKey?: string, model?: string): AIProvider {
    return new ClaudeProvider(apiKey, model);
}
