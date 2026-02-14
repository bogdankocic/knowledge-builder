# Configuration Guide

This guide covers all configuration options for the Knowledge Builder CLI, including environment variables, API keys, provider settings, and integration with existing projects.

## Environment Variables

### API Keys

Knowledge Builder requires an API key from at least one AI provider. Set the appropriate environment variable for your chosen provider:

```bash
# OpenAI (default provider)
export OPENAI_API_KEY="sk-proj-..."

# Anthropic Claude
export ANTHROPIC_API_KEY="sk-ant-..."

# Google Gemini
export GEMINI_API_KEY="AI..."
```

### Setting Environment Variables

#### Temporary (Current Session)

```bash
# Linux/macOS
export OPENAI_API_KEY="sk-proj-..."

# Windows PowerShell
$env:OPENAI_API_KEY="sk-proj-..."

# Windows CMD
set OPENAI_API_KEY=sk-proj-...
```

#### Permanent (Shell Profile)

Add to your shell profile (`~/.bashrc`, `~/.zshrc`, etc.):

```bash
# ~/.bashrc or ~/.zshrc
export OPENAI_API_KEY="sk-proj-..."
export ANTHROPIC_API_KEY="sk-ant-..."
export GEMINI_API_KEY="AI..."
```

Then reload:

```bash
source ~/.bashrc  # or ~/.zshrc
```

#### Using .env File

Create a `.env` file in your project root:

```bash
# .env
OPENAI_API_KEY=sk-proj-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=AI...
```

Note: Knowledge Builder doesn't automatically load `.env` files. Use a tool like `dotenv-cli`:

```bash
# Install dotenv-cli
npm install -g dotenv-cli

# Run with .env
dotenv -- knowledge-builder
```

Or load manually in your shell:

```bash
# Load .env file (bash)
export $(cat .env | xargs)
knowledge-builder
```

## API Keys

### Getting API Keys

| Provider | Where to Get | Key Format |
|----------|--------------|------------|
| OpenAI | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) | `sk-proj-...` |
| Anthropic | [console.anthropic.com](https://console.anthropic.com/) | `sk-ant-...` |
| Google | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) | `AI...` |

### Key Security

**Best Practices:**

1. **Never commit API keys** to version control
2. Add `.env` to your `.gitignore`:
   ```
   # .gitignore
   .env
   .env.local
   .env.*.local
   ```
3. Use environment variables in CI/CD:
   - GitHub Actions: Repository Secrets
   - GitLab CI: CI/CD Variables
   - Jenkins: Credentials

### Verifying API Keys

Check if your keys are set:

```bash
# Linux/macOS
echo $OPENAI_API_KEY
echo $ANTHROPIC_API_KEY
echo $GEMINI_API_KEY

# Windows PowerShell
$env:OPENAI_API_KEY
```

Or run Knowledge Builder with a test:

```bash
knowledge-builder --dry-run
```

If the API key is missing, you'll see an error:

```
Error: API key for openai is not set. Please set the OPENAI_API_KEY environment variable.
```

## Provider-Specific Settings

### OpenAI

**Default Model:** `gpt-4o-mini`

**Environment Variables:**
- `OPENAI_API_KEY` - Required

**Capabilities:**
- Streaming support: Yes
- Max tokens: 128,000 (input) / 16,384 (output)
- Rate limits: Varies by plan

**Usage:**

```bash
# Use OpenAI (default)
knowledge-builder --provider openai

# With streaming
knowledge-builder --provider openai --stream=true
```

**Model Selection:**

The default model is `gpt-4o-mini` for cost efficiency. For programmatic usage, you can override:

```typescript
import { getProvider } from 'knowledge-builder';

const provider = getProvider('openai', { 
  model: 'gpt-4o'  // Use more capable model
});
```

### Anthropic Claude

**Default Model:** `claude-sonnet-4-20250514`

**Environment Variables:**
- `ANTHROPIC_API_KEY` - Required

**Capabilities:**
- Streaming support: Yes
- Max tokens: 200,000 (input) / 8,192 (output)
- Rate limits: Varies by plan

**Usage:**

```bash
# Use Claude
knowledge-builder --provider claude

# With streaming
knowledge-builder --provider claude --stream=true
```

**Model Selection:**

```typescript
import { getProvider } from 'knowledge-builder';

const provider = getProvider('claude', { 
  model: 'claude-opus-4-20250514'  // Use most capable model
});
```

### Google Gemini

**Default Model:** `gemini-1.5-flash`

**Environment Variables:**
- `GEMINI_API_KEY` - Required

**Capabilities:**
- Streaming support: Yes
- Max tokens: 1,000,000+ (input) / 8,192 (output)
- Rate limits: Free tier available

**Usage:**

```bash
# Use Gemini
knowledge-builder --provider gemini

# With streaming
knowledge-builder --provider gemini --stream=true
```

**Model Selection:**

```typescript
import { getProvider } from 'knowledge-builder';

const provider = getProvider('gemini', { 
  model: 'gemini-1.5-pro'  // Use more capable model
});
```

## Output Directory Customization

### Default Output Paths

Each tool has a default output directory:

| Tool | Default Path |
|------|-------------|
| Cursor | `.cursor/rules/` |
| Kilocode | `.kilocode/skills/` |
| Claude Code | `.claude/commands/` |
| OpenClaw | `.openclaw/skills/` |
| Antigravity | `.antigravity/skills/` |

### Customizing Output

For programmatic usage, you can customize output paths:

```typescript
import { writeSkill, Formatter } from 'knowledge-builder';
import { CursorFormatter } from 'knowledge-builder/formatters';

const formatter = new CursorFormatter();
const outputPath = formatter.getOutputPath('my-skill', '/custom/project/path');
```

### Dry Run Preview

Preview where files will be written:

```bash
knowledge-builder --dry-run
```

Output shows exact paths:

```
Files to write:
  .cursor/rules/testing.md
  .cursor/rules/code-review.md
  .kilocode/skills/testing/SKILL.md
  .kilocode/skills/testing/references/patterns.md
```

## Integration with Existing Projects

### Existing AI Tool Configurations

Knowledge Builder detects existing AI tool configurations:

```bash
knowledge-builder --project ./existing-project
```

The analyzer checks for:
- `.cursor/rules/` - Cursor rules
- `.kilocode/skills/` - Kilocode skills
- `.claude/commands/` - Claude Code commands
- `.openclaw/skills/` - OpenClaw skills
- `.antigravity/skills/` - Antigravity skills

### Update Mode

Update existing skills instead of creating new ones:

```bash
knowledge-builder --update
```

This will:
1. Detect existing configurations
2. Create backups of existing files
3. Write updated versions

### Backup Behavior

When using `--update`, backups are created:

```
.cursor/rules/testing.md.bak.2024-01-15
```

### Selective Tool Generation

Generate only for tools you use:

```bash
# Only Cursor
knowledge-builder --tools cursor

# Cursor and Kilocode
knowledge-builder --tools cursor,kilocode
```

### Project Context

Provide additional context for better AI adaptation:

```bash
knowledge-builder --context "Monorepo with Nx, using event-sourcing architecture"
```

Context is included in the AI transformation prompt for more relevant output.

## Configuration File

### Future Support

A configuration file option is planned:

```bash
knowledge-builder --config ./knowledge-builder.config.json
```

Example configuration file format (planned):

```json
{
  "provider": "openai",
  "model": "gpt-4o",
  "tools": ["cursor", "kilocode"],
  "outputDir": "./ai-configs",
  "skills": ["testing", "code-review"],
  "stream": true,
  "backup": true
}
```

### Current Alternative

Use shell aliases for common configurations:

```bash
# ~/.bashrc or ~/.zshrc
alias kb-cursor="knowledge-builder --tools cursor"
alias kb-kilocode="knowledge-builder --tools kilocode"
alias kb-preview="knowledge-builder --dry-run"
alias kb-claude="knowledge-builder --provider claude"
```

## CI/CD Integration

### GitHub Actions

```yaml
# .github/workflows/generate-skills.yml
name: Generate AI Skills

on:
  push:
    paths:
      - 'src/**'
      - 'package.json'
  workflow_dispatch:

jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install Knowledge Builder
        run: npm install -g knowledge-builder
      
      - name: Generate Skills
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: knowledge-builder --tools cursor,kilocode
      
      - name: Commit Changes
        run: |
          git config user.name 'github-actions[bot]'
          git config user.email 'github-actions[bot]@users.noreply.github.com'
          git add .cursor/ .kilocode/
          git diff --quiet && git diff --staged --quiet || git commit -m "Update AI skills"
          git push
```

### GitLab CI

```yaml
# .gitlab-ci.yml
generate-skills:
  stage: build
  image: node:20
  script:
    - npm install -g knowledge-builder
    - knowledge-builder --tools cursor,kilocode
  variables:
    OPENAI_API_KEY: $OPENAI_API_KEY
  artifacts:
    paths:
      - .cursor/
      - .kilocode/
```

### Pre-commit Hook

Run as a pre-commit hook:

```bash
# .git/hooks/pre-commit
#!/bin/bash

# Generate skills before commit
knowledge-builder --tools cursor,kilocode --dry-run

# If changes detected, ask to include them
if [ $? -eq 0 ]; then
  read -p "Skills need updating. Include in commit? [y/N] " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    knowledge-builder --tools cursor,kilocode
    git add .cursor/ .kilocode/
  fi
fi
```

## Troubleshooting

### API Key Not Found

```
Error: API key for openai is not set.
```

**Solution:** Set the environment variable:

```bash
export OPENAI_API_KEY="sk-proj-..."
```

### Rate Limit Errors

```
Error: Rate limit exceeded. Please wait before retrying.
```

**Solution:** Knowledge Builder automatically retries with exponential backoff. If errors persist:

1. Wait a few minutes
2. Use a different provider: `--provider claude`
3. Check your API usage limits

### Invalid API Key

```
Error: Invalid API key provided.
```

**Solution:** Verify your API key:

1. Check the key format (starts with `sk-` for OpenAI)
2. Ensure no extra spaces or newlines
3. Regenerate the key if needed

### No Skills Generated

```
No skills to generate.
```

**Solution:** Check:

1. Master repository path is correct
2. Skills directory exists under `master/skills/`
3. Each skill has a `SKILL.md` file

### Permission Denied

```
Error: EACCES: permission denied, open '.cursor/rules/testing.md'
```

**Solution:** Check file permissions:

```bash
# Check permissions
ls -la .cursor/rules/

# Fix permissions
chmod 644 .cursor/rules/*.md
```

## Environment Variable Reference

| Variable | Provider | Required | Description |
|----------|----------|----------|-------------|
| `OPENAI_API_KEY` | OpenAI | Yes* | OpenAI API key |
| `ANTHROPIC_API_KEY` | Claude | Yes* | Anthropic API key |
| `GEMINI_API_KEY` | Gemini | Yes* | Google AI API key |

*Required only if using that provider

## Provider Comparison

| Feature | OpenAI | Claude | Gemini |
|---------|--------|--------|--------|
| Default Model | gpt-4o-mini | claude-sonnet-4 | gemini-1.5-flash |
| Streaming | Yes | Yes | Yes |
| Context Window | 128K | 200K | 1M+ |
| Free Tier | No | No | Yes |
| Cost (approx.) | $0.15/1M input | $3/1M input | Free tier available |

Choose based on:
- **Cost**: Gemini has a free tier
- **Context size**: Gemini has the largest context
- **Quality**: All providers are capable for skill transformation