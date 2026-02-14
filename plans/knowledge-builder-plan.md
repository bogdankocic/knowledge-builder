# Knowledge Builder - Architecture & Implementation Plan

## Overview

**Knowledge Builder** is a CLI tool that transforms generic, tool-agnostic skills and workflows into project-specific, tool-optimized configurations for multiple AI coding assistants.

**All components live in this monorepo** - the CLI tool, master skills repository, and all supporting files.

## Problem Statement

- Skills and workflows need to be rewritten for each AI tool (Cursor, Claude Code, Kilocode, etc.)
- Project-specific context (tech stack, conventions, APIs) must be manually incorporated
- No unified way to maintain knowledge across different AI tools

## Solution

A CLI tool that:
1. Reads generic skills from the master repository (in this repo)
2. Analyzes the target project (tech stack, structure, conventions)
3. Uses AI to transform and adapt skills for specific tools and projects
4. Outputs to per-tool directories in the target project

---

## Architecture

```mermaid
flowchart TB
    subgraph Monorepo[agent-setup - This Repo]
        subgraph CLI[CLI Tool]
            PA[Project Analyzer]
            ST[Skill Transformer]
            AI[AI Adapter - LLM API]
        end
        subgraph Master[Master Repository]
            GS[Generic Skills]
            GW[Generic Workflows]
        end
    end
    
    subgraph Input
        PP[Target Project Path]
        UP[User Prompts/Context]
    end
    
    subgraph Output[Target Project]
        CD[.cursor/]
        KD[.kilocode/]
        CCD[.claude/]
        OD[.openclaw/]
        AD[.antigravity/]
    end
    
    GS --> ST
    GW --> ST
    PP --> PA
    UP --> ST
    PA --> ST
    ST --> AI
    AI --> ST
    ST --> CD
    ST --> KD
    ST --> CCD
    ST --> OD
    ST --> AD
```

---

## Components

### 1. Monorepo Structure

Everything lives in this repository:

```
agent-setup/                          # This repo
├── cli/                              # CLI tool (knowledge-builder)
│   ├── src/
│   ├── package.json
│   └── ...
│
├── master/                           # Master skills repository
│   ├── skills/                       # Generic, tool-agnostic skills
│   │   ├── testing/
│   │   │   ├── SKILL.md              # Main skill definition
│   │   │   ├── references/           # Documentation links & summaries
│   │   │   │   ├── unit-testing.md
│   │   │   │   └── e2e-testing.md
│   │   │   └── scripts/              # JS helper scripts (implemented)
│   │   │       ├── run-tests.js
│   │   │       └── generate-coverage.js
│   │   │
│   │   ├── code-review/
│   │   │   ├── SKILL.md
│   │   │   ├── references/
│   │   │   └── scripts/
│   │   │
│   │   └── api-development/
│   │       ├── SKILL.md
│   │       ├── references/
│   │       └── scripts/
│   │
│   ├── workflows/                    # Generic workflows
│   │   ├── pr-submission.md
│   │   └── feature-development.md
│   │
│   └── manifest.yaml                 # Registry of all skills/workflows
│
├── .kilocode/                        # Kilocode config for THIS project
│   ├── skills/
│   └── workflows/
│
└── plans/                            # Planning documents
```

#### Skill Components

Each skill consists of:

1. **SKILL.md** - Main skill definition with:
   - YAML frontmatter (name, description, targets)
   - Skill instructions and principles
   - Placeholders for project-specific content

2. **references/** - Documentation and rules:
   - Links to external documentation
   - Summaries of best practices
   - Tool-specific rule references
   - NOT copied verbatim - used as source for AI transformation

3. **scripts/** - Implemented JS helper scripts:
   - Fully implemented Node.js scripts
   - Agent calls these scripts (doesn't implement them)
   - Copied as-is to output (with potential path adjustments)

#### Generic Skill Format

```markdown
---
name: testing
description: Comprehensive testing skill for unit, integration, and e2e tests
targets: [cursor, kilocode, claude-code, openclaw, antigravity]
---

# Testing Skill

## Principles
- Test behavior, not implementation
- Follow AAA pattern: Arrange, Act, Assert

## References
- [Unit Testing Guide](./references/unit-testing.md)
- [E2E Testing Guide](./references/e2e-testing.md)

## Scripts
- `run-tests.js` - Executes test suite with coverage
- `generate-coverage.js` - Generates coverage reports

## Tech Stack Adaptations
{{#if react}}
- Use React Testing Library
{{/if}}

{{#if fastify}}
- Use tap/node:test
{{/if}}

## Project Integration
{{project.conventions.testFolder}}
```

#### Reference File Format

References contain links and summaries, not full documentation:

```markdown
# Unit Testing Guide

## Key Principles
- Test behavior, not implementation
- One assertion per test (when practical)
- Descriptive test names

## External Resources
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Library Docs](https://testing-library.com/)

## Best Practices Summary
1. Arrange-Act-Assert pattern
2. Use test fixtures for common setup
3. Mock external dependencies
```

### 2. Project Analyzer

Detects project characteristics:

```typescript
interface ProjectAnalysis {
  // Tech Stack Detection
  techStack: {
    languages: string[];      // TypeScript, Python, etc.
    frameworks: string[];     // React, Fastify, Django, etc.
    databases: string[];      // PostgreSQL, MongoDB, etc.
    tools: string[];          // Docker, Kubernetes, etc.
  };
  
  // Structure Analysis
  structure: {
    root: string;
    srcDir: string;
    testDir: string;
    configFiles: string[];
  };
  
  // Convention Detection
  conventions: {
    naming: NamingConventions;    // camelCase, snake_case, etc.
    testPattern: string;          // *.test.ts, *_test.py, etc.
    folderStructure: string;      // DDD, MVC, etc.
  };
  
  // Existing Config
  existingConfig: {
    hasCursor: boolean;
    hasKilocode: boolean;
    hasClaudeCode: boolean;
    // ...
  };
}
```

**Detection Sources:**
- `package.json` - dependencies, scripts
- `requirements.txt` / `pyproject.toml` - Python deps
- `go.mod` - Go modules
- File structure patterns
- Existing config files

### 3. CLI Interface

```bash
# Basic usage - analyze and generate all
knowledge-builder

# With options
knowledge-builder --project ./my-project --tools cursor,kilocode

# Interactive mode
knowledge-builder --interactive

# Specific skills only
knowledge-builder --skills testing,code-review

# Add custom context
knowledge-builder --context "We use event-sourcing architecture"

# Dry run - preview without writing
knowledge-builder --dry-run

# Update existing skills
knowledge-builder --update

# Select AI provider
knowledge-builder --provider=openai
knowledge-builder --provider=claude
knowledge-builder --provider=gemini

# Enable streaming (disabled by default)
knowledge-builder --stream=true
knowledge-builder --stream=false
```

#### CLI Options

| Option | Description |
|--------|-------------|
| `--project, -p` | Target project path (default: current directory) |
| `--tools, -t` | Target tools (default: all) |
| `--skills, -s` | Specific skills to generate (default: all) |
| `--context, -c` | Additional context for AI transformation |
| `--interactive, -i` | Interactive mode with prompts |
| `--dry-run` | Preview changes without writing |
| `--update, -u` | Update existing skills |
| `--config` | Path to config file |
| `--provider` | AI provider to use: openai, claude, gemini (default: openai) |
| `--stream` | Enable streaming AI responses: true/false (default: false) |

### 4. AI-Powered Skill Transformer

The core transformation engine with multi-provider support:

```typescript
interface SkillTransformer {
  // Load generic skill from master repo
  loadSkill(skillPath: string): GenericSkill;
  
  // Transform for specific tool and project
  transform(
    skill: GenericSkill,
    targetTool: Tool,
    projectContext: ProjectAnalysis,
    userContext?: string
  ): Promise<TransformedSkill>;
  
  // Write to appropriate directory
  write(transformed: TransformedSkill, outputDir: string): void;
}

// Multi-provider AI interface
interface AIProvider {
  // Streaming completion (for --stream=true)
  streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string>;
  
  // Buffered completion (default, for --stream=false)
  complete(prompt: string, options?: CompletionOptions): Promise<string>;
}

// Provider implementations
class OpenAIProvider implements AIProvider { ... }
class ClaudeProvider implements AIProvider { ... }
class GeminiProvider implements AIProvider { ... }

// Provider factory
function getProvider(name: 'openai' | 'claude' | 'gemini'): AIProvider {
  switch (name) {
    case 'openai': return new OpenAIProvider();
    case 'claude': return new ClaudeProvider();
    case 'gemini': return new GeminiProvider();
  }
}
```

#### Transformation Process

1. **Load Generic Skill** - Parse SKILL.md with placeholders
2. **Analyze Project** - Detect tech stack, conventions, structure
3. **Resolve Placeholders** - Fill in project-specific values
4. **AI Transformation** - Use LLM to adapt for target tool
5. **Copy Scripts** - Scripts copied as-is (already implemented)
6. **Process References** - Transform references for tool format
7. **Write Output** - Write to correct tool directory

#### What Gets Transformed vs Copied

| Component | Treatment | Reason |
|-----------|-----------|--------|
| SKILL.md | Transformed | Needs tool-specific format and project context |
| references/ | Transformed | Links/summaries adapted to tool format |
| scripts/ | Copied as-is | Already implemented, agent just calls them |

#### AI Prompt Strategy

```typescript
const transformationPrompt = `
You are transforming a generic AI skill into a project-specific skill.

## Generic Skill
${genericSkillContent}

## Target Tool
${targetTool} - ${toolFormatSpecs}

## Project Context
- Tech Stack: ${projectAnalysis.techStack}
- Structure: ${projectAnalysis.structure}
- Conventions: ${projectAnalysis.conventions}

## Additional Context
${userContext}

## Task
Transform this generic skill into a project-specific skill for ${targetTool}.
1. Replace all placeholders with project-specific values
2. Add relevant examples using the project's tech stack
3. Include project-specific patterns and conventions
4. Format according to ${targetTool}'s requirements

Output the complete skill file content.
`;
```

### 5. Tool Output Formats

Each AI tool has different configuration structures:

#### Cursor (.cursor/)

```
.cursor/
├── rules/
│   ├── testing.md          # Global rules
│   └── code-review.md
├── .cursorrules            # Alternative single file
└── mcp.json                # MCP configurations
```

**Format:** Markdown rules with specific frontmatter

#### Kilocode (.kilocode/)

```
.kilocode/
├── skills/
│   ├── testing/
│   │   ├── SKILL.md
│   │   └── references/
│   └── code-review/
│       └── SKILL.md
├── workflows/
│   └── pr-submission.md
└── rules/                  # Global rules
```

**Format:** SKILL.md with YAML frontmatter + references

#### Claude Code (.claude/)

```
.claude/
├── CLAUDE.md               # Main context file
├── commands/               # Custom commands
│   └── test.md
└── settings.json           # Settings
```

**Format:** CLAUDE.md with specific structure

#### OpenClaw (.openclaw/)

```
.openclaw/
├── instructions.md         # Main instructions
└── templates/              # Templates
```

**Format:** TBD based on OpenClaw specs

#### Antigravity (.antigravity/)

```
.antigravity/
├── config.yaml             # Configuration
└── skills/                 # Skill definitions
```

**Format:** TBD based on Antigravity specs

---

## Implementation Plan

### Phase 1: Foundation

1. **Project Setup**
   - Initialize `cli/` directory with package.json
   - Configure TypeScript (strict mode)
   - Set up tsx for development

2. **Core Types**
   - Define TypeScript interfaces for skills, projects, tools
   - No validation libraries - use type guards

3. **CLI Entry Point**
   - Parse process.argv natively
   - Handle --help, --version
   - Error handling wrapper

### Phase 2: Core Features

1. **Project Analyzer**
   - Read package.json for dependencies
   - Scan for config files (.cursor, .kilocode, etc.)
   - Detect file structure patterns

2. **Skill Loader**
   - Read SKILL.md from master/
   - Parse YAML frontmatter
   - Load references and scripts metadata

3. **AI Transformer**
   - Multi-provider support (OpenAI, Claude, Gemini)
   - Optional streaming (disabled by default)
   - Prompt template for transformation
   - Handle rate limits gracefully

### Phase 3: Output

1. **Tool Formatters**
   - Cursor formatter
   - Kilocode formatter
   - Claude Code formatter
   - OpenClaw formatter (when specs available)
   - Antigravity formatter (when specs available)

2. **File Writer**
   - Write to target directories
   - Copy scripts as-is
   - Handle existing files (skip or overwrite)

### Phase 4: Polish

1. **User Experience**
   - Progress output (simple console.log)
   - Error messages with context
   - Summary report

2. **Documentation**
   - README with usage examples
   - Skill authoring guide

---

## File Structure

```
agent-setup/                          # This monorepo
├── cli/                              # CLI tool: knowledge-builder
│   ├── src/
│   │   ├── index.ts                  # Entry point
│   │   ├── cli/
│   │   │   ├── commands/
│   │   │   │   ├── generate.ts       # Main generate command
│   │   │   │   ├── init.ts           # Initialize config
│   │   │   │   └── list.ts           # List available skills
│   │   │   └── prompts/              # Interactive prompts
│   │   │
│   │   ├── analyzer/
│   │   │   ├── project-analyzer.ts   # Main analyzer
│   │   │   ├── detectors/
│   │   │   │   ├── tech-stack.ts     # Tech stack detection
│   │   │   │   ├── structure.ts      # Structure detection
│   │   │   │   └── conventions.ts    # Convention detection
│   │   │   └── types.ts
│   │   │
│   │   ├── transformer/
│   │   │   ├── skill-transformer.ts  # Main transformer
│   │   │   ├── ai-adapter.ts         # LLM integration
│   │   │   ├── placeholder-resolver.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── formatters/
│   │   │   ├── base-formatter.ts     # Abstract base
│   │   │   ├── cursor-formatter.ts
│   │   │   ├── kilocode-formatter.ts
│   │   │   ├── claude-code-formatter.ts
│   │   │   ├── openclaw-formatter.ts
│   │   │   └── antigravity-formatter.ts
│   │   │
│   │   ├── writer/
│   │   │   ├── file-writer.ts
│   │   │   └── conflict-resolver.ts
│   │   │
│   │   └── types/
│   │       ├── skill.ts
│   │       ├── project.ts
│   │       ├── tool.ts
│   │       └── config.ts
│   │
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
│
├── master/                           # Master skills repository
│   ├── skills/
│   │   ├── testing/
│   │   │   ├── SKILL.md
│   │   │   ├── references/
│   │   │   └── scripts/
│   │   ├── code-review/
│   │   └── ...
│   │
│   ├── workflows/
│   │   ├── pr-submission.md
│   │   └── ...
│   │
│   └── manifest.yaml
│
├── .kilocode/                        # Kilocode config for this project
│   ├── skills/
│   └── workflows/
│
├── plans/                            # Planning documents
│   └── knowledge-builder-plan.md
│
├── package.json                      # Root package (workspaces)
└── README.md
```

---

## Configuration

### Project Config (Optional)

Target projects can have a `.knowledge-builder.yaml` for persistent settings:

```yaml
# .knowledge-builder.yaml (in target project)
version: 1

# Target tools
tools:
  - cursor
  - kilocode

# Project-specific context
context:
  architecture: event-sourcing
  conventions:
    naming: camelCase
    testPattern: '*.test.ts'
  
# Skill selection
skills:
  include:
    - testing
    - code-review
    - api-development
  exclude:
    - mobile-development

# AI Settings
ai:
  provider: openai  # or anthropic
  model: gpt-4
```

### Environment Variables

```bash
# AI Provider API Keys (set the one for your chosen provider)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
```

---

## Technical Architecture

**Philosophy: Bare-bones, performant, and light.**

### Tech Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| Runtime | Node.js | Native JSON support, fast I/O |
| Language | TypeScript | Type safety, excellent DX |
| Build | tsx | No build step for dev, esbuild for prod |
| CLI Framework | Native `process.argv` + prompts | Zero dependencies for argument parsing |
| HTTP Client | Native `fetch` | Built-in, no axios/superagent |
| AI SDK | OpenAI, Anthropic, Google AI | Multi-provider support |
| File Operations | Native `fs/promises` | No extra dependencies |
| Templates | Template literals | No template engines |

### Minimal Dependencies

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

### Architecture Principles

1. **Zero Runtime Bloat**
   - No heavy frameworks (no Commander, Yargs, Oclif)
   - No template engines (Handlebars, EJS)
   - No unnecessary abstractions

2. **Native-First**
   - Use Node.js built-ins whenever possible
   - `fs/promises` for file operations
   - `fetch` for HTTP requests
   - `process.argv` for CLI parsing

3. **Optional Streaming AI Responses**
   - Streaming disabled by default (--stream=false)
   - When enabled (--stream=true), process chunks as they arrive
   - Buffered responses provide complete output at once

4. **Lazy Loading**
   - Load skills only when needed
   - Read files on-demand, not upfront
   - Process one skill at a time

### Core Module Structure

```typescript
// cli/src/index.ts - Entry point (~50 lines)
// Parse args, call commands, handle errors

// cli/src/commands/generate.ts - Main command (~100 lines)
// Orchestrate: analyze → transform → write

// cli/src/analyzer/index.ts - Project analyzer (~150 lines)
// Detect tech stack from package.json, files

// cli/src/transformer/index.ts - Skill transformer (~200 lines)
// Load skill, call AI, format output

// cli/src/ai/index.ts - AI adapter (~100 lines)
// Single function: stream completion

// cli/src/writer/index.ts - File writer (~80 lines)
// Write to correct directories

// cli/src/formatters/*.ts - Tool formatters (~50 lines each)
// Convert generic skill to tool format
```

### Performance Targets

| Metric | Target |
|--------|--------|
| Cold start | < 100ms |
| Skill transformation | < 5s per skill |
| Memory usage | < 50MB |
| Binary size | < 5MB (compiled) |

### Execution Flow

```
User runs command
       ↓
Parse args (native)
       ↓
Analyze project (read package.json, scan files)
       ↓
For each skill:
  ├── Read SKILL.md
  ├── Read references/
  ├── Call AI API (streaming)
  ├── Format for target tool
  └── Write to output directory
       ↓
Done (print summary)
```

### Error Handling

- Fail fast with clear messages
- No retry logic (let user handle)
- Exit codes: 0=success, 1=error, 2=validation

---

## Dependencies

**Minimal and purposeful:**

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

**Why this minimal set:**
- `openai` - OpenAI API for GPT models
- `@anthropic-ai/sdk` - Anthropic API for Claude models
- `@google/generative-ai` - Google AI API for Gemini models
- `typescript` - Type safety during development
- `tsx` - Run TypeScript directly, no build step needed in dev
- `@types/node` - TypeScript definitions for Node.js built-ins

---

## Open Questions

1. **OpenClaw & Antigravity Formats** - Need to research exact configuration formats for these tools. Can proceed with Cursor, Kilocode, Claude Code first.

2. **Skill Versioning** - How to handle updates to master skills without losing project customizations? Consider: skill version in frontmatter, detect outdated generated skills.

---

## Next Steps

1. Create `cli/` directory structure
2. Implement core CLI entry point
3. Build project analyzer
4. Implement AI transformer
5. Create formatters (start with Kilocode)
6. Add master skills to `master/` directory
