# Plan: Rewrite Fastify Skill to Knowledge Builder CLI Skill

## Summary

Rewrite the existing `fastify-modular-agent-ddd` skill to become `knowledge-builder-cli`, aligning with the tech stack and architecture defined in `knowledge-builder-plan.md`.

## Current State

**Existing Skill**: `fastify-modular-agent-ddd`
- Focused on Fastify v4 backend services with DDD structure
- References: project-structure.md, fastify-patterns.md, testing.md
- Tech: Fastify, BullMQ, JSON Schema, TypeScript

**Target Tech Stack** (from knowledge-builder-plan.md):
- Runtime: Node.js with TypeScript
- CLI: Native `process.argv` (no Commander/Yargs)
- HTTP: Native `fetch` (no axios)
- Files: Native `fs/promises`
- AI: OpenAI SDK (minimal)
- Build: tsx for development
- Philosophy: Zero runtime bloat, native-first, minimal dependencies

## Changes Required

### 1. Directory Rename
- **From**: `.kilocode/skills/fastify-modular-agent-ddd/`
- **To**: `.kilocode/skills/knowledge-builder-cli/`

### 2. SKILL.md Rewrite

**New Structure**:
```markdown
---
name: knowledge-builder-cli
description: Build and maintain the Knowledge Builder CLI tool - a minimal, native-first CLI that transforms generic skills into project-specific configurations for multiple AI coding assistants.
---

# Knowledge Builder CLI

## Overview
[Description of the CLI tool purpose]

## Quick Start Decision
- If adding CLI commands → Command Workflow
- If adding project analysis → Analyzer Workflow
- If adding AI transformation → Transformer Workflow
- If adding tool formatters → Formatter Workflow

## Core Principles
- Zero Runtime Bloat
- Native-First
- Streaming AI Responses
- Lazy Loading

## Workflows
[Command, Analyzer, Transformer, Formatter workflows]

## Output Expectations
[Minimal dependencies, native APIs, clear error handling]
```

### 3. Reference Files

#### references/project-structure.md
Replace Fastify DDD structure with CLI tool structure:
```
cli/
├── src/
│   ├── index.ts              # Entry point (~50 lines)
│   ├── cli/
│   │   ├── commands/         # generate.ts, init.ts, list.ts
│   │   └── prompts/          # Interactive prompts
│   ├── analyzer/             # Project analysis
│   ├── transformer/          # Skill transformation
│   ├── formatters/           # Tool-specific formatters
│   ├── writer/               # File output
│   └── types/                # TypeScript interfaces
├── tests/
├── package.json
└── tsconfig.json
```

#### references/cli-patterns.md (NEW)
Replace fastify-patterns.md with:
- Native argument parsing patterns
- Native fetch for HTTP
- Native fs/promises for file operations
- Error handling patterns
- Streaming response patterns

#### references/ai-integration.md (NEW)
- Multi-provider support (OpenAI, Claude, Gemini)
- Provider abstraction interface
- Streaming completions for each provider
- Prompt template structure
- Rate limit handling
- Environment variable configuration

#### references/testing.md (UPDATE)
- Unit testing CLI commands
- Mocking file system operations
- Mocking AI responses
- Integration test patterns for CLI

### 4. Files to Delete
- `.kilocode/skills/fastify-modular-agent-ddd/` (entire directory after creating new skill)

## Implementation Order

1. Create new directory `.kilocode/skills/knowledge-builder-cli/`
2. Write new `SKILL.md`
3. Write `references/project-structure.md`
4. Write `references/cli-patterns.md`
5. Write `references/ai-integration.md`
6. Write `references/testing.md`
7. Delete old `fastify-modular-agent-ddd/` directory

## Key Patterns to Document

### Native Argument Parsing
```typescript
// Parse process.argv directly, no Commander/Yargs
const args = process.argv.slice(2);
const parsed = parseArgs(args); // custom minimal parser
```

### Native Fetch
```typescript
// Use built-in fetch, no axios
const response = await fetch(url, options);
const data = await response.json();
```

### Native File Operations
```typescript
// Use fs/promises, no extra dependencies
import { readFile, writeFile } from 'fs/promises';
const content = await readFile(path, 'utf-8');
```

### OpenAI Streaming
```typescript
// Stream responses for faster feedback
const stream = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [...],
  stream: true,
});
for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content || '');
}
```

### Claude Streaming
```typescript
const stream = await anthropic.messages.stream({
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 4096,
  messages: [...],
});
for await (const event of stream) {
  if (event.type === 'content_block_delta') {
    process.stdout.write(event.delta.text);
  }
}
```

### Gemini Streaming
```typescript
const result = await gemini.generateContentStream({
  contents: [{ role: 'user', parts: [{ text: prompt }] }],
});
for await (const chunk of result.stream) {
  process.stdout.write(chunk.text());
}
```

## Dependencies to Document

```json
{
  "dependencies": {
    "openai": "^4.0.0",
    "@anthropic-ai/sdk": "^0.30.0",
    "@google/generative-ai": "^0.21.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "tsx": "^4.0.0",
    "@types/node": "^20.0.0"
  }
}
```

## Multi-Provider AI Support

### CLI Option
```bash
# Select provider via CLI
knowledge-builder --provider=openai
knowledge-builder --provider=claude
knowledge-builder --provider=gemini

# Enable streaming (disabled by default)
knowledge-builder --stream=true
knowledge-builder --stream=false  # default behavior
```

### Environment Variables
```bash
# API Keys for each provider
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
```

### Provider Abstraction
```typescript
interface AIProvider {
  streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string>;
  complete(prompt: string, options?: CompletionOptions): Promise<string>;
}

// Implementations
class OpenAIProvider implements AIProvider { ... }
class ClaudeProvider implements AIProvider { ... }
class GeminiProvider implements AIProvider { ... }

// Factory
function getProvider(name: 'openai' | 'claude' | 'gemini'): AIProvider {
  switch (name) {
    case 'openai': return new OpenAIProvider();
    case 'claude': return new ClaudeProvider();
    case 'gemini': return new GeminiProvider();
  }
}

// Usage with streaming option
const provider = getProvider(options.provider);
if (options.stream) {
  for await (const chunk of provider.streamCompletion(prompt)) {
    process.stdout.write(chunk);
  }
} else {
  const result = await provider.complete(prompt);
  console.log(result);
}
```

## Architecture Principles

1. **Zero Runtime Bloat** - No heavy frameworks
2. **Native-First** - Use Node.js built-ins
3. **Optional Streaming** - AI responses can stream or buffer (default: buffered)
4. **Lazy Loading** - Load skills only when needed
