# AI Integration (Multi-Provider)

## Provider Interface

All AI providers implement a common interface.

```typescript
// src/types/ai.ts
export interface CompletionOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AIProvider {
  streamCompletion(
    prompt: string,
    options?: CompletionOptions
  ): AsyncIterable<string>;
  
  complete(
    prompt: string,
    options?: CompletionOptions
  ): Promise<string>;
}
```

## Provider Factory

```typescript
// src/ai/index.ts
import type { AIProvider } from '../types/ai.js';
import { OpenAIProvider } from './openai.js';
import { ClaudeProvider } from './claude.js';
import { GeminiProvider } from './gemini.js';

export type ProviderName = 'openai' | 'claude' | 'gemini';

export function getProvider(name: ProviderName): AIProvider {
  switch (name) {
    case 'openai':
      return new OpenAIProvider();
    case 'claude':
      return new ClaudeProvider();
    case 'gemini':
      return new GeminiProvider();
    default:
      throw new Error(`Unknown provider: ${name}`);
  }
}
```

## OpenAI Provider

```typescript
// src/ai/openai.ts
import OpenAI from 'openai';
import type { AIProvider, CompletionOptions } from '../types/ai.js';

export class OpenAIProvider implements AIProvider {
  private client: OpenAI;
  
  constructor() {
    this.client = new OpenAI();
  }
  
  async *streamCompletion(
    prompt: string,
    options?: CompletionOptions
  ): AsyncIterable<string> {
    const stream = await this.client.chat.completions.create({
      model: options?.model ?? 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.7,
      stream: true,
    });
    
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
  
  async complete(
    prompt: string,
    options?: CompletionOptions
  ): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: options?.model ?? 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.7,
    });
    
    return response.choices[0]?.message?.content ?? '';
  }
}
```

## Claude Provider

```typescript
// src/ai/claude.ts
import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider, CompletionOptions } from '../types/ai.js';

export class ClaudeProvider implements AIProvider {
  private client: Anthropic;
  
  constructor() {
    this.client = new Anthropic();
  }
  
  async *streamCompletion(
    prompt: string,
    options?: CompletionOptions
  ): AsyncIterable<string> {
    const stream = this.client.messages.stream({
      model: options?.model ?? 'claude-3-5-sonnet-20241022',
      max_tokens: options?.maxTokens ?? 4096,
      messages: [{ role: 'user', content: prompt }],
    });
    
    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        yield event.delta.text;
      }
    }
  }
  
  async complete(
    prompt: string,
    options?: CompletionOptions
  ): Promise<string> {
    const response = await this.client.messages.create({
      model: options?.model ?? 'claude-3-5-sonnet-20241022',
      max_tokens: options?.maxTokens ?? 4096,
      messages: [{ role: 'user', content: prompt }],
    });
    
    const textBlock = response.content.find(b => b.type === 'text');
    return textBlock?.text ?? '';
  }
}
```

## Gemini Provider

```typescript
// src/ai/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIProvider, CompletionOptions } from '../types/ai.js';

export class GeminiProvider implements AIProvider {
  private genAI: GoogleGenerativeAI;
  
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');
  }
  
  async *streamCompletion(
    prompt: string,
    options?: CompletionOptions
  ): AsyncIterable<string> {
    const model = this.genAI.getGenerativeModel({
      model: options?.model ?? 'gemini-pro',
    });
    
    const result = await model.generateContentStream({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });
    
    for await (const chunk of result.stream) {
      yield chunk.text();
    }
  }
  
  async complete(
    prompt: string,
    options?: CompletionOptions
  ): Promise<string> {
    const model = this.genAI.getGenerativeModel({
      model: options?.model ?? 'gemini-pro',
    });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });
    
    return result.response.text();
  }
}
```

## Usage with Streaming Option

```typescript
// src/transformer/index.ts
import { getProvider, type ProviderName } from '../ai/index.js';

export async function transformSkill(
  skillContent: string,
  projectContext: ProjectAnalysis,
  providerName: ProviderName,
  stream: boolean = false
): Promise<string> {
  const provider = getProvider(providerName);
  const prompt = buildTransformationPrompt(skillContent, projectContext);
  
  if (stream) {
    let result = '';
    for await (const chunk of provider.streamCompletion(prompt)) {
      process.stdout.write(chunk);
      result += chunk;
    }
    console.log(); // Newline after streaming
    return result;
  }
  
  return provider.complete(prompt);
}
```

## Environment Variables

```bash
# Required API keys (set at least one)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
```

## Rate Limit Handling

```typescript
// Simple retry with exponential backoff
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}
```

## When to Load This Reference

- When adding new AI providers
- When implementing streaming vs buffered responses
- When handling rate limits
- When configuring environment variables
