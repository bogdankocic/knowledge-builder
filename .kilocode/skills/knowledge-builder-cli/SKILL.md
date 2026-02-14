---
name: knowledge-builder-cli
description: Build and maintain the Knowledge Builder CLI tool - a minimal, native-first CLI that transforms generic skills into project-specific configurations for multiple AI coding assistants. Use when working on CLI commands, project analysis, AI transformation logic, tool formatters, or any code within the cli/ directory.
---

# Knowledge Builder CLI

## Overview

A CLI tool that transforms generic, tool-agnostic skills into project-specific, tool-optimized configurations for multiple AI coding assistants (Cursor, Kilocode, Claude Code, OpenClaw, Antigravity).

## Quick Start Decision

- If adding CLI commands → [Command Workflow](#command-workflow)
- If adding project analysis → [Analyzer Workflow](#analyzer-workflow)
- If adding AI transformation → [Transformer Workflow](#transformer-workflow)
- If adding tool formatters → [Formatter Workflow](#formatter-workflow)
- For project structure → Load [references/project-structure.md](references/project-structure.md)
- For native Node.js patterns → Load [references/cli-patterns.md](references/cli-patterns.md)
- For AI provider integration → Load [references/ai-integration.md](references/ai-integration.md)
- For testing conventions → Load [references/testing.md](references/testing.md)

## Core Principles

### Zero Runtime Bloat

No heavy frameworks. Use native Node.js APIs.

```typescript
// ❌ Avoid
import commander from 'commander';
import axios from 'axios';

// ✅ Prefer
const args = process.argv.slice(2);
const response = await fetch(url);
```

### Native-First

Use built-in Node.js capabilities:

- **Arguments**: `process.argv` directly
- **HTTP**: Native `fetch` (Node 18+)
- **Files**: `fs/promises` module
- **Paths**: `path` module

### Optional Streaming

AI responses can stream or buffer. Default: buffered.

```bash
knowledge-builder --stream=true   # Stream output
knowledge-builder --stream=false  # Buffer output (default)
```

### Lazy Loading

Load skills only when needed. Parse frontmatter on-demand.

## Command Workflow

1. Create command file in `src/cli/commands/`
2. Parse arguments using native `process.argv`
3. Validate required options early
4. Delegate to service layer
5. Return appropriate exit codes

```typescript
// src/cli/commands/generate.ts
export async function generateCommand(args: string[]): Promise<number> {
  const options = parseArgs(args);
  if (!options.project) {
    console.error('Error: --project required');
    return 1;
  }
  await generateSkills(options);
  return 0;
}
```

## Analyzer Workflow

1. Read `package.json` for dependencies
2. Scan for config files (`.cursor`, `.kilocode`, etc.)
3. Detect file structure patterns
4. Return `ProjectAnalysis` object

Load [references/project-structure.md](references/project-structure.md) for detection patterns.

## Transformer Workflow

1. Load generic skill from `master/` directory
2. Parse YAML frontmatter
3. Apply project context via AI
4. Return transformed skill content

Load [references/ai-integration.md](references/ai-integration.md) for multi-provider patterns.

## Formatter Workflow

1. Receive transformed skill content
2. Apply tool-specific formatting
3. Write to correct output directory

| Tool | Output Dir | Format |
|------|------------|--------|
| Cursor | `.cursor/rules/` | Markdown with frontmatter |
| Kilocode | `.kilocode/skills/` | SKILL.md with YAML |
| Claude Code | `.claude/` | CLAUDE.md format |
| OpenClaw | `.openclaw/` | TBD |
| Antigravity | `.antigravity/` | TBD |

## Output Expectations

- Minimal dependencies (only AI SDKs)
- Native Node.js APIs for all operations
- Clear error messages with exit codes
- No PII in logs or output
- Scripts copied as-is, not transformed
