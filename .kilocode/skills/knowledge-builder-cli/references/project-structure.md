# Project Structure (CLI Tool)

## Target Layout

```
cli/
├── src/
│   ├── index.ts              # Entry point (~50 lines)
│   ├── cli/
│   │   ├── commands/         # Command handlers
│   │   │   ├── generate.ts   # Main generation command
│   │   │   ├── init.ts       # Initialize config
│   │   │   └── list.ts       # List available skills
│   │   ├── prompts/          # Interactive prompts
│   │   │   └── index.ts      # Prompt utilities
│   │   └── args.ts           # Argument parsing
│   ├── analyzer/
│   │   ├── index.ts          # Main analyzer entry
│   │   ├── tech-stack.ts     # Tech stack detection
│   │   ├── structure.ts      # File structure analysis
│   │   └── conventions.ts    # Convention detection
│   ├── transformer/
│   │   ├── index.ts          # Transformer entry
│   │   ├── loader.ts         # Skill loading
│   │   └── prompts.ts        # AI prompt templates
│   ├── formatters/
│   │   ├── index.ts          # Formatter factory
│   │   ├── cursor.ts         # Cursor output format
│   │   ├── kilocode.ts       # Kilocode output format
│   │   ├── claude-code.ts    # Claude Code format
│   │   ├── openclaw.ts       # OpenClaw format
│   │   └── antigravity.ts    # Antigravity format
│   ├── writer/
│   │   ├── index.ts          # File writer entry
│   │   └── scripts.ts        # Script copy logic
│   ├── ai/
│   │   ├── index.ts          # AI provider factory
│   │   ├── openai.ts         # OpenAI provider
│   │   ├── claude.ts         # Claude provider
│   │   └── gemini.ts         # Gemini provider
│   └── types/
│       ├── index.ts          # Type exports
│       ├── skill.ts          # Skill interfaces
│       ├── project.ts        # Project analysis types
│       └── config.ts         # Config types
├── tests/
│   ├── commands/
│   ├── analyzer/
│   ├── transformer/
│   └── formatters/
├── package.json
└── tsconfig.json
```

## Entry Point Pattern

Keep `src/index.ts` minimal:

```typescript
// src/index.ts
import { runCLI } from './cli/index.js';

process.exitCode = await runCLI(process.argv.slice(2));
```

## Conventions

- Each directory has an `index.ts` that exports public API
- Commands are thin - delegate to services
- Types are centralized in `src/types/`
- AI providers implement common interface
- Formatters are stateless functions

## When to Load This Reference

- When creating new commands or services
- When deciding where to place new functionality
- When refactoring the CLI structure
