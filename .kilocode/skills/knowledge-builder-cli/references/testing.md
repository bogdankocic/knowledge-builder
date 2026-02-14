# Testing Conventions (CLI)

## Scope

- Unit test individual functions and classes
- Integration test command workflows
- Mock external dependencies (AI providers, file system)

## Test Structure

```
tests/
├── commands/
│   ├── generate.test.ts
│   └── list.test.ts
├── analyzer/
│   ├── tech-stack.test.ts
│   └── structure.test.ts
├── transformer/
│   └── loader.test.ts
├── formatters/
│   ├── cursor.test.ts
│   └── kilocode.test.ts
└── fixtures/
    ├── sample-skill.md
    └── sample-package.json
```

## Testing CLI Commands

```typescript
// tests/commands/generate.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { generateCommand } from '../../src/cli/commands/generate.js';
import { mkdir, writeFile, rm } from 'fs/promises';
import { join } from 'path';

describe('generateCommand', () => {
  const testDir = join(process.cwd(), 'test-temp');
  
  beforeEach(async () => {
    await mkdir(testDir, { recursive: true });
    await writeFile(
      join(testDir, 'package.json'),
      JSON.stringify({ name: 'test-project' })
    );
  });
  
  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });
  
  it('returns error when project not found', async () => {
    const exitCode = await generateCommand(['--project', '/nonexistent']);
    expect(exitCode).toBe(1);
  });
  
  it('generates skills for valid project', async () => {
    const exitCode = await generateCommand(['--project', testDir]);
    expect(exitCode).toBe(0);
  });
});
```

## Mocking AI Providers

```typescript
// tests/transformer/loader.test.ts
import { describe, it, expect, vi } from 'vitest';
import { transformSkill } from '../../src/transformer/index.js';
import { getProvider } from '../../src/ai/index.js';

vi.mock('../../src/ai/index.js', () => ({
  getProvider: vi.fn(),
}));

describe('transformSkill', () => {
  it('calls AI provider with correct prompt', async () => {
    const mockComplete = vi.fn().mockResolvedValue('transformed content');
    vi.mocked(getProvider).mockReturnValue({
      complete: mockComplete,
      streamCompletion: vi.fn(),
    });
    
    const result = await transformSkill(
      'skill content',
      { techStack: { languages: ['TypeScript'] } } as any,
      'openai',
      false
    );
    
    expect(result).toBe('transformed content');
    expect(mockComplete).toHaveBeenCalled();
  });
});
```

## Mocking File System

```typescript
// tests/analyzer/tech-stack.test.ts
import { describe, it, expect, vi } from 'vitest';
import { detectTechStack } from '../../src/analyzer/tech-stack.js';

vi.mock('fs/promises', () => ({
  readFile: vi.fn(),
}));

describe('detectTechStack', () => {
  it('detects TypeScript from package.json', async () => {
    const { readFile } = await import('fs/promises');
    vi.mocked(readFile).mockResolvedValue(
      JSON.stringify({
        dependencies: { typescript: '^5.0.0' },
        devDependencies: { '@types/node': '^20.0.0' },
      })
    );
    
    const result = await detectTechStack('/project');
    
    expect(result.languages).toContain('TypeScript');
  });
});
```

## Test Fixtures

```typescript
// tests/fixtures/sample-skill.md
export const SAMPLE_SKILL = `---
name: testing
description: Test skill description
---

# Testing Skill

## Principles
- Test behavior, not implementation
`;

// tests/fixtures/sample-package.json
export const SAMPLE_PACKAGE_JSON = {
  name: 'test-project',
  dependencies: {
    typescript: '^5.0.0',
    react: '^18.0.0',
  },
};
```

## Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- generate.test.ts

# Run with coverage
npm test -- --coverage
```

## When to Load This Reference

- When adding new test files
- When mocking AI providers or file system
- When creating test fixtures
