/**
 * OpenAI provider implementation for Knowledge Builder CLI
 * 
 * Implements the AIProvider interface using the OpenAI SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */

import OpenAI from 'openai';
import type { AIProvider, CompletionOptions } from '../core/index.js';

/**
 * Default model for OpenAI completions
 */
const DEFAULT_MODEL = 'gpt-4o-mini';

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
    if (error instanceof OpenAI.APIError) {
        return error.status === 429 || (error.status !== null && error.status >= 500);
    }
    return false;
}

/**
 * OpenAI provider implementation
 */
export class OpenAIProvider implements AIProvider {
    readonly name = 'openai';
    private client: OpenAI;
    private model: string;

    /**
     * Create a new OpenAI provider
     * @param apiKey - OpenAI API key (defaults to OPENAI_API_KEY env var)
     * @param model - Model to use (defaults to gpt-4o-mini)
     */
    constructor(apiKey?: string, model?: string) {
        const key = apiKey ?? process.env.OPENAI_API_KEY;
        if (!key) {
            throw new Error('OpenAI API key is required. Set OPENAI_API_KEY environment variable or pass apiKey parameter.');
        }

        this.client = new OpenAI({ apiKey: key });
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
                const response = await this.client.chat.completions.create({
                    model: this.model,
                    messages: this.buildMessages(prompt, options),
                    temperature: options?.temperature ?? 0.7,
                    max_tokens: options?.maxTokens ?? 4096,
                });

                const content = response.choices[0]?.message?.content;
                if (!content) {
                    throw new Error('OpenAI returned empty response');
                }

                return content;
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

        throw lastError ?? new Error('OpenAI completion failed after retries');
    }

    /**
     * Complete a prompt with streaming response
     * Implements retry logic with exponential backoff for rate limits
     */
    async *streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const stream = await this.client.chat.completions.create({
                    model: this.model,
                    messages: this.buildMessages(prompt, options),
                    temperature: options?.temperature ?? 0.7,
                    max_tokens: options?.maxTokens ?? 4096,
                    stream: true,
                });

                for await (const chunk of stream) {
                    const content = chunk.choices[0]?.delta?.content;
                    if (content) {
                        yield content;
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

        throw lastError ?? new Error('OpenAI streaming completion failed after retries');
    }

    /**
     * Build messages array for the OpenAI API
     */
    private buildMessages(prompt: string, options?: CompletionOptions): OpenAI.Chat.ChatCompletionMessageParam[] {
        const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

        if (options?.systemPrompt) {
            messages.push({ role: 'system', content: options.systemPrompt });
        }

        messages.push({ role: 'user', content: prompt });

        return messages;
    }
}

/**
 * Create an OpenAI provider instance
 * @param apiKey - Optional API key (defaults to OPENAI_API_KEY env var)
 * @param model - Optional model (defaults to gpt-4o-mini)
 */
export function createOpenAIProvider(apiKey?: string, model?: string): AIProvider {
    return new OpenAIProvider(apiKey, model);
}
