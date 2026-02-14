# CLI Patterns (Native Node.js)

## Argument Parsing

Parse `process.argv` directly without Commander or Yargs.

```typescript
// src/cli/args.ts
interface ParsedArgs {
  project?: string;
  tools?: string[];
  skills?: string[];
  context?: string;
  provider: 'openai' | 'claude' | 'gemini';
  stream: boolean;
  dryRun: boolean;
  interactive: boolean;
}

export function parseArgs(args: string[]): ParsedArgs {
  const result: ParsedArgs = {
    provider: 'openai',
    stream: false,
    dryRun: false,
    interactive: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--project' || arg === '-p') {
      result.project = args[++i];
    } else if (arg === '--tools' || arg === '-t') {
      result.tools = args[++i]?.split(',');
    } else if (arg === '--skills' || arg === '-s') {
      result.skills = args[++i]?.split(',');
    } else if (arg === '--context' || arg === '-c') {
      result.context = args[++i];
    } else if (arg === '--provider') {
      const provider = args[++i];
      if (['openai', 'claude', 'gemini'].includes(provider)) {
        result.provider = provider as ParsedArgs['provider'];
      }
    } else if (arg === '--stream=true') {
      result.stream = true;
    } else if (arg === '--stream=false') {
      result.stream = false;
    } else if (arg === '--dry-run') {
      result.dryRun = true;
    } else if (arg === '--interactive' || arg === '-i') {
      result.interactive = true;
    }
  }

  return result;
}
```

## Native Fetch

Use built-in `fetch` (Node.js 18+). No axios.

```typescript
// Simple GET
const response = await fetch(url);
const data = await response.json();

// POST with body
const response = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt }),
});

// Error handling
if (!response.ok) {
  throw new Error(`HTTP ${response.status}: ${response.statusText}`);
}
```

## File Operations

Use `fs/promises` for async file operations.

```typescript
import { readFile, writeFile, mkdir, readdir, stat } from 'fs/promises';
import { join, dirname } from 'path';

// Read file
const content = await readFile(path, 'utf-8');

// Write file (creates directories if needed)
async function writeToFile(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, 'utf-8');
}

// List directory recursively
async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Check if path exists
async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}
```

## Error Handling

Centralized error handling with clear exit codes.

```typescript
// src/cli/errors.ts
export class CLIError extends Error {
  constructor(
    message: string,
    public exitCode: number = 1
  ) {
    super(message);
    this.name = 'CLIError';
  }
}

// Exit codes
export const EXIT_CODES = {
  SUCCESS: 0,
  INVALID_ARGS: 1,
  FILE_NOT_FOUND: 2,
  AI_ERROR: 3,
  WRITE_ERROR: 4,
} as const;

// Usage in commands
export async function runCLI(args: string[]): Promise<number> {
  try {
    const options = parseArgs(args);
    await executeCommand(options);
    return EXIT_CODES.SUCCESS;
  } catch (error) {
    if (error instanceof CLIError) {
      console.error(`Error: ${error.message}`);
      return error.exitCode;
    }
    console.error('Unexpected error:', error);
    return 1;
  }
}
```

## Console Output

Structured output with optional verbosity.

```typescript
// src/cli/output.ts
export const logger = {
  info: (msg: string) => console.log(`ℹ ${msg}`),
  success: (msg: string) => console.log(`✓ ${msg}`),
  warn: (msg: string) => console.warn(`⚠ ${msg}`),
  error: (msg: string) => console.error(`✗ ${msg}`),
  debug: (msg: string, verbose: boolean) => {
    if (verbose) console.log(`[debug] ${msg}`);
  },
};
```

## YAML Frontmatter Parsing

Parse skill files with YAML frontmatter.

```typescript
// Simple frontmatter parser
export function parseFrontmatter(content: string): {
  frontmatter: Record<string, unknown>;
  body: string;
} {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  
  if (!match) {
    return { frontmatter: {}, body: content };
  }
  
  // Parse YAML (use simple key-value parsing or import yaml library)
  const frontmatterText = match[1];
  const frontmatter: Record<string, unknown> = {};
  
  for (const line of frontmatterText.split('\n')) {
    const [key, ...valueParts] = line.split(':');
    if (key && valueParts.length) {
      frontmatter[key.trim()] = valueParts.join(':').trim();
    }
  }
  
  return { frontmatter, body: match[2] };
}
```

## When to Load This Reference

- When implementing CLI argument parsing
- When adding file operations
- When implementing error handling patterns
- When parsing skill files
