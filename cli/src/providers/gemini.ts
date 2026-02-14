/**
 * Gemini (Google) provider implementation for Knowledge Builder CLI
 * 
 * Implements the AIProvider interface using the Google Generative AI SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */

import { GoogleGenerativeAI, GenerativeModel, Content, Part } from '@google/generative-ai';
import type { AIProvider, CompletionOptions } from '../core/index.js';

/**
 * Default model for Gemini completions
 */
const DEFAULT_MODEL = 'gemini-1.5-flash';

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
 * Google API errors have a different structure
 */
function isRetryableError(error: unknown): boolean {
    if (error instanceof Error) {
        // Google API errors often contain status in the message or have a status property
        const googleError = error as Error & { status?: number; statusCode?: number };
        const status = googleError.status ?? googleError.statusCode;

        // Check for rate limit or server error status codes
        if (status === 429 || (status !== undefined && status >= 500)) {
            return true;
        }

        // Check for rate limit in error message
        const message = error.message.toLowerCase();
        if (message.includes('rate limit') || message.includes('429') || message.includes('quota')) {
            return true;
        }
    }
    return false;
}

/**
 * Gemini provider implementation
 */
export class GeminiProvider implements AIProvider {
    readonly name = 'gemini';
    private model: GenerativeModel;

    /**
     * Create a new Gemini provider
     * @param apiKey - Google API key (defaults to GEMINI_API_KEY env var)
     * @param modelName - Model to use (defaults to gemini-1.5-flash)
     */
    constructor(apiKey?: string, modelName?: string) {
        const key = apiKey ?? process.env.GEMINI_API_KEY;
        if (!key) {
            throw new Error('Google API key is required. Set GEMINI_API_KEY environment variable or pass apiKey parameter.');
        }

        const genAI = new GoogleGenerativeAI(key);
        this.model = genAI.getGenerativeModel({ model: modelName ?? DEFAULT_MODEL });
    }

    /**
     * Complete a prompt with buffered response
     * Implements retry logic with exponential backoff for rate limits
     */
    async complete(prompt: string, options?: CompletionOptions): Promise<string> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const generationConfig = {
                    temperature: options?.temperature ?? 0.7,
                    maxOutputTokens: options?.maxTokens ?? 4096,
                };

                // Build the content parts
                const parts: Part[] = [{ text: prompt }];

                // Use system instruction if provided
                if (options?.systemPrompt) {
                    // Gemini handles system instructions differently
                    // We prepend it to the prompt for compatibility
                    parts.unshift({ text: `System Instructions: ${options.systemPrompt}\n\n` });
                }

                const result = await this.model.generateContent({
                    contents: [{ role: 'user', parts }],
                    generationConfig,
                });

                const response = result.response;
                const text = response.text();

                if (!text) {
                    throw new Error('Gemini returned empty response');
                }

                return text;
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

        throw lastError ?? new Error('Gemini completion failed after retries');
    }

    /**
     * Complete a prompt with streaming response
     * Implements retry logic with exponential backoff for rate limits
     */
    async *streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const generationConfig = {
                    temperature: options?.temperature ?? 0.7,
                    maxOutputTokens: options?.maxTokens ?? 4096,
                };

                // Build the content parts
                const parts: Part[] = [{ text: prompt }];

                // Use system instruction if provided
                if (options?.systemPrompt) {
                    parts.unshift({ text: `System Instructions: ${options.systemPrompt}\n\n` });
                }

                const result = await this.model.generateContentStream({
                    contents: [{ role: 'user', parts }],
                    generationConfig,
                });

                for await (const chunk of result.stream) {
                    const text = chunk.text();
                    if (text) {
                        yield text;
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

        throw lastError ?? new Error('Gemini streaming completion failed after retries');
    }
}

/**
 * Create a Gemini provider instance
 * @param apiKey - Optional API key (defaults to GEMINI_API_KEY env var)
 * @param model - Optional model (defaults to gemini-1.5-flash)
 */
export function createGeminiProvider(apiKey?: string, model?: string): AIProvider {
    return new GeminiProvider(apiKey, model);
}
