# Knowledge Builder CLI

A minimal, native-first CLI that transforms generic skills into project-specific configurations for multiple AI coding assistants.

## Overview

Knowledge Builder takes tool-agnostic skill definitions from a master repository and generates optimized configurations for your project's specific tech stack and conventions. It analyzes your project, then uses AI to adapt generic skills into tool-specific formats.

**Supported AI Tools:**

| Tool | Output Directory | Format |
|------|-----------------|--------|
| Cursor | `.cursor/rules/` | Markdown with YAML frontmatter |
| Kilocode | `.kilocode/skills/` | SKILL.md with references/ and scripts/ |
| Claude Code | `.claude/commands/` | Markdown commands |
| OpenClaw | `.openclaw/skills/` | Markdown with frontmatter |
| Antigravity | `.antigravity/skills/` | Markdown with metadata |

## Requirements

- **Node.js 18+** (for native `fetch` support)
- npm or yarn
- AI provider API key (OpenAI, Anthropic, or Google)

## Installation

### Global Installation

Install globally to use `knowledge-builder` from anywhere:

```bash
# Clone and install
git clone https://github.com/example/knowledge-builder.git
cd knowledge-builder/cli
npm install
npm run build
npm link

# Now you can run it from any project
knowledge-builder --help
```

### Local Installation

Add to your project as a development dependency:

```bash
cd your-project
npm install --save-dev knowledge-builder
```

Then use via npx:

```bash
npx knowledge-builder --help
```

### From Source

For development or customization:

```bash
git clone https://github.com/example/knowledge-builder.git
cd knowledge-builder/cli
npm install
npm run build
```

## Quick Start

```bash
# Navigate to your project
cd /path/to/your/project

# Generate skills for all supported tools
knowledge-builder

# Or specify a project path
knowledge-builder --project /path/to/project
```

The CLI will:
1. Analyze your project's tech stack, structure, and conventions
2. Load generic skills from the master repository
3. Transform each skill using AI to match your project context
4. Write tool-specific configurations to the appropriate directories

## CLI Options

| Option | Short | Argument | Description | Default |
|--------|-------|----------|-------------|---------|
| `--project` | `-p` | `<path>` | Target project directory | Current directory |
| `--tools` | `-t` | `<tools>` | Target AI tools (comma-separated) | All tools |
| `--skills` | `-s` | `<skills>` | Specific skills to generate | All skills |
| `--context` | `-c` | `<text>` | Additional context for AI transformation | None |
| `--interactive` | `-i` | | Enable interactive mode with prompts | false |
| `--dry-run` | | | Preview changes without writing files | false |
| `--update` | `-u` | | Update existing skills instead of creating new | false |
| `--config` | | `<path>` | Path to configuration file | None |
| `--provider` | | `<provider>` | AI provider (openai, claude, gemini) | openai |
| `--stream` | | `<true\|false>` | Enable streaming output from AI | false |
| `--help` | `-h` | | Show help message | |
| `--version` | `-v` | | Show CLI version | |

## Usage Examples

### Basic Usage

Generate all skills for all tools in the current project:

```bash
knowledge-builder
```

### Target Specific Project

Analyze and generate for a project in a different directory:

```bash
knowledge-builder --project ~/projects/my-app
```

### Specific Tools

Generate only for Cursor and Kilocode:

```bash
knowledge-builder --tools cursor,kilocode
```

Generate for a single tool:

```bash
knowledge-builder -t claude-code
```

### Specific Skills

Generate only the "testing" and "code-review" skills:

```bash
knowledge-builder --skills testing,code-review
```

### Interactive Mode

Enable interactive prompts for each skill transformation:

```bash
knowledge-builder --interactive
```

Interactive mode allows you to:
- Review each skill before transformation
- Provide additional context per skill
- Approve or skip individual transformations

### Dry Run

Preview what would be generated without writing files:

```bash
knowledge-builder --dry-run
```

Output shows:
- Files that would be created
- Files that would be overwritten
- Total number of changes

### Multiple Tools with Context

Provide additional context for better AI adaptation:

```bash
knowledge-builder \
  --tools cursor,kilocode \
  --context "We use event-sourcing architecture with CQRS pattern"
```

### Using Different AI Providers

Use Claude instead of OpenAI:

```bash
knowledge-builder --provider claude
```

Use Gemini:

```bash
knowledge-builder --provider gemini
```

### Streaming Output

Enable real-time streaming of AI responses:

```bash
knowledge-builder --stream=true
```

### Combined Options

Full example with multiple options:

```bash
knowledge-builder \
  --project ./my-project \
  --tools cursor,kilocode \
  --skills testing,security \
  --context "TypeScript monorepo with Nx" \
  --provider claude \
  --stream=true \
  --interactive
```

## Supported Tools

### Cursor

- **Output**: `.cursor/rules/{skill-name}.md`
- **Format**: Markdown with YAML frontmatter containing glob patterns
- **Features**: 
  - Embedded references in main file
  - Script references noted in comments
- **Docs**: [Cursor Rules Documentation](https://docs.cursor.sh/context/rules)

### Kilocode

- **Output**: `.kilocode/skills/{skill-name}/`
- **Format**: SKILL.md with separate references/ and scripts/ directories
- **Features**:
  - Full skill structure with subdirectories
  - Executable scripts copied directly
  - Reference files as separate markdown
- **Docs**: [Kilocode Skills](https://github.com/kilocode/kilocode)

### Claude Code

- **Output**: `.claude/commands/{skill-name}.md`
- **Format**: Markdown with YAML frontmatter
- **Features**:
  - References embedded as sections
  - Scripts noted as executable references
- **Docs**: [Claude Code Commands](https://claude.ai/docs)

### OpenClaw

- **Output**: `.openclaw/skills/{skill-name}/`
- **Format**: SKILL.md with references subdirectory
- **Features**:
  - Similar structure to Kilocode
  - Reference files in separate directory

### Antigravity

- **Output**: `.antigravity/skills/{skill-name}.md`
- **Format**: Markdown with metadata header
- **Features**:
  - Single-file skill format
  - Embedded references

## Configuration

### Environment Variables

API keys are configured via environment variables:

```bash
# OpenAI (default provider)
export OPENAI_API_KEY="sk-..."

# Anthropic Claude
export ANTHROPIC_API_KEY="sk-ant-..."

# Google Gemini
export GEMINI_API_KEY="AI..."
```

You can set these in your shell profile or use a `.env` file:

```bash
# .env file in project root
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=AI...
```

### API Keys

| Provider | Environment Variable | Key Format |
|----------|---------------------|------------|
| OpenAI | `OPENAI_API_KEY` | `sk-...` |
| Claude | `ANTHROPIC_API_KEY` | `sk-ant-...` |
| Gemini | `GEMINI_API_KEY` | `AI...` |

Get your API keys from:
- **OpenAI**: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- **Anthropic**: [console.anthropic.com](https://console.anthropic.com/)
- **Google**: [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### Provider-Specific Settings

Default models used by each provider:

| Provider | Default Model | Can Override |
|----------|--------------|--------------|
| OpenAI | `gpt-4o` | Yes, via code |
| Claude | `claude-sonnet-4-20250514` | Yes, via code |
| Gemini | `gemini-1.5-flash` | Yes, via code |

For advanced configuration, see the [Configuration Guide](docs/configuration.md).

## Architecture

```
cli/
src/
  cli/              # CLI layer
    args.ts         # Argument parsing (native, no frameworks)
    help.ts         # Help display
    errors.ts       # Error handling and exit codes
    commands/       # Command implementations
      generate.ts   # Main generate command
      interactive.ts # Interactive mode

  core/             # Business logic
    analyzer.ts     # Project analysis
    skill-loader.ts # Load skills from master repository
    transformer.ts  # AI-powered skill transformation
    writer.ts       # Write output files
    types.ts        # TypeScript type definitions

  providers/        # AI provider implementations
    openai.ts       # OpenAI GPT integration
    claude.ts       # Anthropic Claude integration
    gemini.ts       # Google Gemini integration
    factory.ts      # Provider factory

  formatters/       # Tool-specific output formatters
    cursor.ts       # Cursor rules format
    kilocode.ts     # Kilocode skills format
    claude-code.ts  # Claude Code commands format
    openclaw.ts     # OpenClaw skills format
    antigravity.ts  # Antigravity skills format

  utils/            # Utilities
    logger.ts       # Logging with levels
    progress.ts     # Progress indicators
    summary.ts      # Result summarization
```

### Data Flow

```
Master Skills Repository
        |
        v
  [Skill Loader]  <--- Loads SKILL.md files with frontmatter
        |
        v
  [Analyzer]  <------- Analyzes target project
        |
        v
  [Transformer]  <---- AI adapts skills to project context
        |
        v
  [Formatter]  <------ Converts to tool-specific format
        |
        v
  [Writer]  <--------- Writes to target directories
```

### Design Principles

- **Zero Runtime Bloat**: No heavy CLI frameworks - uses native `process.argv` parsing
- **Native-First**: Built-in `fetch`, `fs/promises`, no polyfills needed
- **Optional Streaming**: AI responses buffered by default, streaming optional
- **Minimal Dependencies**: Only AI SDKs required (openai, @anthropic-ai/sdk, @google/generative-ai)
- **Type-Safe**: Full TypeScript with runtime type guards

## Development

### Building

```bash
npm run build
```

Outputs compiled JavaScript to `dist/` directory.

### Development Mode

Run directly with TypeScript using tsx:

```bash
npm run dev -- --help
npm run dev -- --project ./test-project --dry-run
```

### Testing

```bash
# Run tests (when available)
npm test
```

### Project Structure

The project follows a clean architecture with:
- **CLI Layer**: Handles user interaction and command parsing
- **Core Layer**: Pure business logic, no external dependencies
- **Provider Layer**: AI provider abstractions
- **Formatter Layer**: Tool-specific output generation
- **Utility Layer**: Cross-cutting concerns

### Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes following the existing code style
4. Run tests: `npm test`
5. Build: `npm run build`
6. Submit a pull request

### Creating New Skills

See the [Skill Authoring Guide](docs/skill-authoring.md) for details on creating skills for the master repository.

## API Documentation

For programmatic usage, see the [API Reference](docs/api.md).

## License

MIT
