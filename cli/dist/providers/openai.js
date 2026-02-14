/**
 * OpenAI provider implementation for Knowledge Builder CLI
 *
 * Implements the AIProvider interface using the OpenAI SDK.
 * Supports both streaming and buffered completion with rate limit handling.
 */
import OpenAI from 'openai';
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
function calculateDelay(attempt) {
    return BASE_DELAY_MS * Math.pow(2, attempt);
}
/**
 * Sleep for a given number of milliseconds
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
/**
 * Check if an error is a rate limit error (429) or server error (5xx)
 */
function isRetryableError(error) {
    if (error instanceof OpenAI.APIError) {
        return error.status === 429 || (error.status !== null && error.status >= 500);
    }
    return false;
}
/**
 * OpenAI provider implementation
 */
export class OpenAIProvider {
    name = 'openai';
    client;
    model;
    /**
     * Create a new OpenAI provider
     * @param apiKey - OpenAI API key (defaults to OPENAI_API_KEY env var)
     * @param model - Model to use (defaults to gpt-4o-mini)
     */
    constructor(apiKey, model) {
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
    async complete(prompt, options) {
        let lastError = null;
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
            }
            catch (error) {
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
    async *streamCompletion(prompt, options) {
        let lastError = null;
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
            }
            catch (error) {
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
    buildMessages(prompt, options) {
        const messages = [];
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
export function createOpenAIProvider(apiKey, model) {
    return new OpenAIProvider(apiKey, model);
}
//# sourceMappingURL=openai.js.map