# Skill Authoring Guide

This guide explains how to create new skills for the Knowledge Builder master repository. Skills are tool-agnostic definitions that get transformed into project-specific configurations.

## Overview

A skill is a reusable, tool-agnostic definition that teaches AI coding assistants how to perform specific tasks. When you run Knowledge Builder, it:

1. Loads your skill from the master repository
2. Analyzes the target project's tech stack and conventions
3. Uses AI to adapt the skill to the project's context
4. Outputs tool-specific configurations

## Skill Structure

A skill is a directory containing at minimum a `SKILL.md` file:

```
skills/
  {skill-name}/
    SKILL.md           # Required: Main skill definition
    references/        # Optional: Supporting reference files
      {ref-name}.md
    scripts/           # Optional: Executable scripts
      {script-name}.js
```

### SKILL.md

The main skill file with YAML frontmatter:

```markdown
---
name: Testing
description: Guide for writing comprehensive tests
targets: [cursor, kilocode, claude-code, openclaw, antigravity]
---

## Principles

Write tests that are:
- **Fast**: Tests should run in milliseconds
- **Isolated**: Each test should be independent
- **Repeatable**: Same input, same output
- **Self-validating**: Pass/fail is clear
- **Timely**: Write tests alongside code

## Tech Stack Adaptations

### {{#if framework.react}}
Use React Testing Library for component tests:
```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('button increments counter', async () => {
  render(<Counter />);
  const button = screen.getByRole('button', { name: /increment/i });
  await userEvent.click(button);
  expect(screen.getByText('1')).toBeInTheDocument();
});
```
{{/if}}

### {{#if framework.vue}}
Use Vue Test Utils for component tests:
```typescript
import { mount } from '@vue/test-utils';
import Counter from './Counter.vue';

test('button increments counter', async () => {
  const wrapper = mount(Counter);
  await wrapper.find('button').trigger('click');
  expect(wrapper.text()).toContain('1');
});
```
{{/if}}

## References

See [testing-patterns.md](references/testing-patterns.md) for common patterns.
```

### references/

Reference files provide additional context without cluttering the main skill:

```
references/
  testing-patterns.md
  mocking-guide.md
  fixtures.md
```

Each reference is a markdown file:

```markdown
# Testing Patterns

## Arrange-Act-Assert

Structure tests clearly:

\`\`\`typescript
// Arrange
const input = 'test data';
const expected = 'TEST DATA';

// Act
const result = processInput(input);

// Assert
expect(result).toBe(expected);
\`\`\`

## Given-When-Then (BDD Style)

For behavioral tests:

\`\`\`typescript
describe('User Authentication', () => {
  test('Given valid credentials, When user logs in, Then session is created', () => {
    // Given
    const credentials = { username: 'user', password: 'pass' };
    
    // When
    const session = login(credentials);
    
    // Then
    expect(session).toBeDefined();
    expect(session.userId).toBe('user');
  });
});
\`\`\`
```

### scripts/

Executable scripts that support the skill:

```
scripts/
  run-tests.js
  generate-coverage.js
```

Scripts are copied to the output directory for tools that support them (like Kilocode):

```javascript
// run-tests.js
#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function runTests() {
  console.log('Running test suite...');
  
  const { stdout, stderr } = await execAsync('npm test');
  
  if (stdout) console.log(stdout);
  if (stderr) console.error(stderr);
}

runTests().catch(console.error);
```

## YAML Frontmatter

The frontmatter defines skill metadata:

```yaml
---
name: string           # Required: Display name of the skill
description: string    # Required: Brief description
targets: [string]      # Optional: Target tools (defaults to all)
---
```

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Human-readable skill name |
| `description` | string | Yes | Brief description of what the skill teaches |
| `targets` | string[] | No | List of target tools. If omitted, targets all tools |

### Target Tools

Valid values for `targets`:

- `cursor` - Cursor AI
- `kilocode` - Kilocode
- `claude-code` - Claude Code
- `openclaw` - OpenClaw
- `antigravity` - Antigravity

Example targeting specific tools:

```yaml
---
name: Cursor-Specific Rules
description: Rules specific to Cursor IDE
targets: [cursor]
---
```

## Content Guidelines

### Principles Section

The core guidance that applies regardless of tech stack:

```markdown
## Principles

- Keep functions small and focused
- Use meaningful names
- Avoid deep nesting
- Write self-documenting code
```

### Tech Stack Adaptations

Use placeholders to adapt content based on the project's detected tech stack:

```markdown
## Tech Stack Adaptations

### {{#if language.typescript}}
Use TypeScript strict mode:
```typescript
interface Config {
  apiUrl: string;
  timeout: number;
}

const config: Config = {
  apiUrl: process.env.API_URL!,
  timeout: 5000
};
```
{{/if}}

### {{#if language.python}}
Use type hints:
```python
from dataclasses import dataclass

@dataclass
class Config:
    api_url: str
    timeout: int = 5000

config = Config(api_url=os.environ['API_URL'])
```
{{/if}}
```

### References Section

Link to reference files for detailed information:

```markdown
## References

- [API Patterns](references/api-patterns.md) - REST and GraphQL patterns
- [Error Handling](references/error-handling.md) - Error handling strategies
- [Security](references/security.md) - Security best practices
```

### Scripts Section

Document available scripts:

```markdown
## Scripts

- `scripts/setup.sh` - Initialize project dependencies
- `scripts/lint.sh` - Run linting checks
```

## Placeholders

Placeholders are replaced during transformation based on the project's detected characteristics.

### Tech Stack Adaptations

Conditional content based on detected technologies:

```markdown
{{#if techStack.languages.includes('typescript')}}
TypeScript-specific guidance here
{{/if}}

{{#if techStack.frameworks.includes('react')}}
React-specific guidance here
{{/if}}

{{#if techStack.databases.includes('postgresql')}}
PostgreSQL-specific guidance here
{{/if}}
```

### Available Conditions

| Placeholder | Description |
|-------------|-------------|
| `{{#if language.typescript}}` | Project uses TypeScript |
| `{{#if language.javascript}}` | Project uses JavaScript |
| `{{#if language.python}}` | Project uses Python |
| `{{#if framework.react}}` | Project uses React |
| `{{#if framework.vue}}` | Project uses Vue |
| `{{#if framework.angular}}` | Project uses Angular |
| `{{#if framework.nextjs}}` | Project uses Next.js |
| `{{#if database.postgresql}}` | Project uses PostgreSQL |
| `{{#if database.mongodb}}` | Project uses MongoDB |
| `{{#if tools.docker}}` | Project uses Docker |
| `{{#if tools.kubernetes}}` | Project uses Kubernetes |

### Project Integration

Reference project-specific information:

```markdown
## Project Structure

This project follows the structure detected in {{project.root}}:
- Source code: {{project.srcDir}}
- Tests: {{project.testDir}}

## Conventions

Based on detected conventions:
- File naming: {{conventions.naming.files}}
- Component naming: {{conventions.naming.components}}
```

## Best Practices

### 1. Keep Skills Focused

Each skill should address a single domain:

- **Good**: "Testing", "Code Review", "API Design"
- **Avoid**: "Best Practices" (too broad)

### 2. Write Tool-Agnostic Content

Don't include tool-specific syntax in the main content:

```markdown
# Bad - tool-specific
Add this to your .cursorrules file...

# Good - tool-agnostic
Configure your AI assistant with these rules...
```

### 3. Use References for Details

Keep the main SKILL.md concise. Move detailed examples to references:

```
SKILL.md          # Principles and overview
references/
  examples.md     # Detailed examples
  patterns.md     # Common patterns
  anti-patterns.md # What to avoid
```

### 4. Provide Tech Stack Adaptations

The AI transformer works best with clear conditional sections:

```markdown
## Implementation

{{#if framework.react}}
React implementation details...
{{/if}}

{{#if framework.vue}}
Vue implementation details...
{{/if}}

{{#if language.typescript}}
TypeScript-specific notes...
{{/if}}
```

### 5. Include Executable Scripts

For skills that involve commands or automation:

```
scripts/
  lint.sh
  format.sh
  test-coverage.sh
```

### 6. Test Your Skill

Before submitting:

```bash
# Test transformation
knowledge-builder --skills your-skill-name --dry-run

# Check output for each tool
knowledge-builder --skills your-skill-name --tools cursor --dry-run
knowledge-builder --skills your-skill-name --tools kilocode --dry-run
```

## Testing Your Skill

### Local Testing

1. Create your skill in the master repository:

```bash
mkdir -p master/skills/your-skill
touch master/skills/your-skill/SKILL.md
```

2. Run Knowledge Builder with dry-run:

```bash
knowledge-builder --skills your-skill --dry-run
```

3. Review the preview output for each tool.

### Testing Specific Tools

Test each target tool separately:

```bash
# Test Cursor output
knowledge-builder --skills your-skill --tools cursor --dry-run

# Test Kilocode output
knowledge-builder --skills your-skill --tools kilocode --dry-run

# Test Claude Code output
knowledge-builder --skills your-skill --tools claude-code --dry-run
```

### Interactive Testing

Use interactive mode to see AI transformation in action:

```bash
knowledge-builder --skills your-skill --interactive
```

This allows you to:
- See the project analysis
- Review the transformation prompt
- Approve or modify the output

## Examples

### Minimal Skill

```
skills/
  clean-code/
    SKILL.md
```

```markdown
---
name: Clean Code
description: Principles for writing clean, maintainable code
---

## Principles

1. **Meaningful Names**: Use names that reveal intent
2. **Small Functions**: Functions should do one thing well
3. **Avoid Comments**: Write self-documenting code
4. **DRY**: Don't Repeat Yourself
5. **SOLID**: Follow SOLID principles
```

### Complete Skill

```
skills/
  api-design/
    SKILL.md
    references/
      rest-patterns.md
      graphql-patterns.md
      error-handling.md
      authentication.md
    scripts/
      generate-openapi.js
      validate-schema.js
```

SKILL.md:
```markdown
---
name: API Design
description: Guidelines for designing robust APIs
targets: [cursor, kilocode, claude-code]
---

## Principles

- **Consistency**: Use consistent naming and patterns
- **Versioning**: Plan for API evolution
- **Documentation**: Document all endpoints
- **Error Handling**: Provide meaningful error messages
- **Security**: Authenticate and authorize all requests

## Tech Stack Adaptations

### {{#if framework.express}}
Use Express Router for organization:
```typescript
import { Router } from 'express';
import { validateRequest } from '../middleware';

const router = Router();

router.get('/users/:id', validateRequest, getUser);
router.post('/users', validateRequest, createUser);

export default router;
```
{{/if}}

### {{#if framework.fastify}}
Use Fastify plugins:
```typescript
import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';

export default fp(async (fastify: FastifyInstance) => {
  fastify.get('/users/:id', {
    schema: {
      params: UserIdSchema,
      response: { 200: UserSchema }
    }
  }, getUser);
});
```
{{/if}}

## References

- [REST Patterns](references/rest-patterns.md)
- [GraphQL Patterns](references/graphql-patterns.md)
- [Error Handling](references/error-handling.md)
- [Authentication](references/authentication.md)

## Scripts

- `generate-openapi.js` - Generate OpenAPI spec from code
- `validate-schema.js` - Validate request/response schemas
```

## Contributing Skills

To contribute a skill to the master repository:

1. Fork the repository
2. Create your skill directory under `skills/`
3. Test thoroughly with `--dry-run`
4. Submit a pull request

### Skill Review Criteria

Skills are reviewed for:

- **Clarity**: Is the guidance clear and actionable?
- **Completeness**: Are all relevant tech stacks covered?
- **Tool-Agnostic**: Does it work for all target tools?
- **References**: Are detailed examples in reference files?
- **Scripts**: Are automation scripts included where appropriate?