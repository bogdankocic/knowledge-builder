# API Reference

This document provides a comprehensive reference for the Knowledge Builder CLI's programmatic API. Use this to integrate Knowledge Builder into your own tools or extend its functionality.

## Table of Contents

- [Core Module](#core-module)
- [Types](#types)
- [Type Guards](#type-guards)
- [Analyzer](#analyzer)
- [Skill Loader](#skill-loader)
- [Transformer](#transformer)
- [Writer](#writer)
- [Providers](#providers)
- [Formatters](#formatters)
- [Utilities](#utilities)

## Core Module

The main entry point for programmatic access:

```typescript
import {
  // Types
  Tool,
  GenericSkill,
  TransformedSkill,
  ProjectAnalysis,
  CLIOptions,
  
  // Functions
  analyzeProject,
  loadSkill,
  transformSkill,
  writeSkill,
} from 'knowledge-builder';
```

## Types

### Tool

```typescript
type Tool = 'cursor' | 'kilocode' | 'claude-code' | 'openclaw' | 'antigravity';
```

Supported AI coding assistant tools.

### AIProviderName

```typescript
type AIProviderName = 'openai' | 'claude' | 'gemini';
```

Supported AI providers.

### NamingConventions

```typescript
interface NamingConventions {
  files: FileNamingConvention;
  variables: VariableNamingConvention;
  components: ComponentNamingConvention;
}

type FileNamingConvention = 'camelCase' | 'snake_case' | 'kebab-case' | 'PascalCase';
type VariableNamingConvention = 'camelCase' | 'snake_case' | 'PascalCase';
type ComponentNamingConvention = 'PascalCase' | 'camelCase';
```

Detected naming conventions in a project.

### TechStack

```typescript
interface TechStack {
  languages: string[];    // e.g., ['TypeScript', 'JavaScript']
  frameworks: string[];   // e.g., ['React', 'Express']
  databases: string[];    // e.g., ['PostgreSQL', 'Redis']
  tools: string[];        // e.g., ['Docker', 'Kubernetes']
}
```

Detected technology stack.

### ProjectStructure

```typescript
interface ProjectStructure {
  root: string;           // Project root path
  srcDir: string | null;  // Source directory path
  testDir: string | null; // Test directory path
  configFiles: string[];  // Configuration files found
}
```

Project structure information.

### ProjectConventions

```typescript
interface ProjectConventions {
  naming: NamingConventions;
  testPattern: string | null;     // e.g., '*.test.ts'
  folderStructure: string | null; // e.g., 'feature-based'
}
```

Project conventions information.

### ExistingConfig

```typescript
interface ExistingConfig {
  hasCursor: boolean;
  hasKilocode: boolean;
  hasClaudeCode: boolean;
  hasOpenClaw: boolean;
  hasAntigravity: boolean;
}
```

Existing AI tool configuration status.

### ProjectAnalysis

```typescript
interface ProjectAnalysis {
  techStack: TechStack;
  structure: ProjectStructure;
  conventions: ProjectConventions;
  existingConfig: ExistingConfig;
}
```

Complete project analysis result.

### Reference

```typescript
interface Reference {
  name: string;        // File name
  path: string;        // Absolute path
  content?: string;    // File content (when loaded)
}
```

Reference to an external file or resource.

### Script

```typescript
interface Script {
  name: string;        // File name
  path: string;        // Absolute path
  content?: string;    // Script content (when loaded)
}
```

Executable script associated with a skill.

### GenericSkill

```typescript
interface GenericSkill {
  name: string;           // Skill name
  description: string;    // Skill description
  targets: Tool[];        // Target tools
  content: string;        // Main skill content
  references: Reference[]; // Reference files
  scripts: Script[];      // Associated scripts
}
```

Generic skill from the master repository.

### TransformedSkill

```typescript
interface TransformedSkill {
  name: string;           // Skill name
  targetTool: Tool;       // Target tool
  content: string;        // Transformed content
  references: Reference[]; // Reference files
  scripts: Script[];      // Associated scripts
}
```

Transformed skill after AI processing.

### CompletionOptions

```typescript
interface CompletionOptions {
  temperature?: number;    // Sampling temperature (0-2)
  maxTokens?: number;      // Maximum tokens to generate
  systemPrompt?: string;   // System prompt for the AI
}
```

Options for AI completion requests.

### CLIOptions

```typescript
interface CLIOptions {
  project: string;          // Project path
  tools: Tool[];            // Target tools
  skills: string[];         // Specific skills (empty = all)
  context: string | null;   // Additional context
  interactive: boolean;     // Interactive mode
  dryRun: boolean;          // Dry run mode
  update: boolean;          // Update existing
  config: string | null;    // Config file path
  provider: AIProviderName; // AI provider
  stream: boolean;          // Streaming mode
}
```

Command-line interface options.

## Type Guards

All type guards return `value is T` and perform runtime validation.

### isTool

```typescript
function isTool(value: unknown): value is Tool;
```

Validates that a value is a valid Tool string.

```typescript
import { isTool } from 'knowledge-builder';

if (isTool('cursor')) {
  // TypeScript knows it's a Tool
}
```

### isAIProviderName

```typescript
function isAIProviderName(value: unknown): value is AIProviderName;
```

Validates AI provider names.

### isTechStack

```typescript
function isTechStack(value: unknown): value is TechStack;
```

Validates TechStack objects.

### isProjectStructure

```typescript
function isProjectStructure(value: unknown): value is ProjectStructure;
```

Validates ProjectStructure objects.

### isProjectAnalysis

```typescript
function isProjectAnalysis(value: unknown): value is ProjectAnalysis;
```

Validates complete ProjectAnalysis objects.

### isGenericSkill

```typescript
function isGenericSkill(value: unknown): value is GenericSkill;
```

Validates GenericSkill objects.

### isTransformedSkill

```typescript
function isTransformedSkill(value: unknown): value is TransformedSkill;
```

Validates TransformedSkill objects.

### isCLIOptions

```typescript
function isCLIOptions(value: unknown): value is CLIOptions;
```

Validates CLIOptions objects.

## Analyzer

### analyzeProject

```typescript
async function analyzeProject(projectPath: string): Promise<ProjectAnalysis>;
```

Analyze a project and return complete analysis.

**Parameters:**
- `projectPath` - Absolute path to the project root

**Returns:** Complete project analysis

**Example:**

```typescript
import { analyzeProject } from 'knowledge-builder';

const analysis = await analyzeProject('/path/to/project');

console.log(analysis.techStack.languages);   // ['TypeScript']
console.log(analysis.techStack.frameworks);  // ['React']
console.log(analysis.structure.srcDir);      // 'src'
console.log(analysis.conventions.naming.files); // 'kebab-case'
```

### detectTechStack

```typescript
async function detectTechStack(projectPath: string): Promise<TechStack>;
```

Detect technology stack from a project.

### detectStructure

```typescript
async function detectStructure(projectPath: string): Promise<ProjectStructure>;
```

Detect project structure.

### detectConventions

```typescript
async function detectConventions(projectPath: string): Promise<ProjectConventions>;
```

Detect project conventions.

### detectExistingConfig

```typescript
async function detectExistingConfig(projectPath: string): Promise<ExistingConfig>;
```

Detect existing AI tool configurations.

## Skill Loader

### loadSkill

```typescript
async function loadSkill(skillPath: string): Promise<GenericSkill>;
```

Load a single skill from a skill directory.

**Parameters:**
- `skillPath` - Path to the skill directory (containing SKILL.md)

**Returns:** Complete GenericSkill object

**Throws:** Error if SKILL.md not found or parsing fails

**Example:**

```typescript
import { loadSkill } from 'knowledge-builder';

const skill = await loadSkill('./master/skills/testing');

console.log(skill.name);        // 'Testing'
console.log(skill.description); // 'Guide for writing tests'
console.log(skill.targets);      // ['cursor', 'kilocode', ...]
console.log(skill.content);      // Main skill content
```

### loadAllSkills

```typescript
async function loadAllSkills(masterPath: string): Promise<GenericSkill[]>;
```

Load all skills from the master repository.

**Parameters:**
- `masterPath` - Path to the master directory (containing skills/ subdirectory)

**Returns:** Array of GenericSkill objects

**Example:**

```typescript
import { loadAllSkills } from 'knowledge-builder';

const skills = await loadAllSkills('./master');

for (const skill of skills) {
  console.log(skill.name);
}
```

### listAvailableSkills

```typescript
async function listAvailableSkills(masterPath: string): Promise<string[]>;
```

List available skill names without loading them.

### skillExists

```typescript
async function skillExists(skillName: string, masterPath: string): Promise<boolean>;
```

Check if a skill exists.

### loadSkillMetadata

```typescript
async function loadSkillMetadata(skillPath: string): Promise<{
  name: string;
  description: string;
  targets: Tool[];
}>;
```

Load only the skill metadata (frontmatter) without loading content.

### parseFrontmatter

```typescript
function parseFrontmatter(content: string): ParseResult;
```

Parse YAML frontmatter from SKILL.md content.

**Returns:**

```typescript
interface ParseResult {
  success: boolean;
  data?: ParsedFrontmatter;
  error?: string;
}

interface ParsedFrontmatter {
  name: string;
  description: string;
  targets: Tool[];
  raw: string;      // Raw frontmatter text
  content: string;  // Body content after frontmatter
}
```

**Example:**

```typescript
import { parseFrontmatter } from 'knowledge-builder';

const result = parseFrontmatter(`---
name: Testing
description: Guide for tests
---
# Testing
Content here...`);

if (result.success) {
  console.log(result.data.name); // 'Testing'
}
```

## Transformer

### transformSkill

```typescript
async function transformSkill(
  skill: GenericSkill,
  targetTool: Tool,
  projectContext: ProjectAnalysis,
  userContext?: string,
  options?: TransformOptions
): Promise<TransformedSkill>;
```

Transform a generic skill into a project-specific skill.

**Parameters:**
- `skill` - The generic skill to transform
- `targetTool` - The target tool to transform for
- `projectContext` - Project analysis context
- `userContext` - Optional additional user context
- `options` - Transformation options

**Returns:** The transformed skill

**Example:**

```typescript
import { 
  loadSkill, 
  analyzeProject, 
  transformSkill 
} from 'knowledge-builder';

const skill = await loadSkill('./master/skills/testing');
const analysis = await analyzeProject('/path/to/project');

const transformed = await transformSkill(
  skill,
  'cursor',
  analysis,
  'We use Jest for testing',
  { providerName: 'openai' }
);

console.log(transformed.content);
```

### TransformOptions

```typescript
interface TransformOptions {
  provider?: AIProvider;           // AI provider instance
  providerName?: AIProviderName;   // AI provider name
  stream?: boolean;                // Enable streaming
  onChunk?: (chunk: string) => void; // Streaming callback
  completionOptions?: CompletionOptions;
  promptOptions?: PromptBuilderOptions;
}
```

### transformSkills

```typescript
async function transformSkills(
  skills: GenericSkill[],
  targetTool: Tool,
  projectContext: ProjectAnalysis,
  userContext?: string,
  options?: TransformOptions
): Promise<TransformedSkill[]>;
```

Transform multiple skills for a single tool.

### canTransform

```typescript
function canTransform(skill: GenericSkill, targetTool: Tool): boolean;
```

Check if a skill can be transformed for a target tool.

### getValidTargetTools

```typescript
function getValidTargetTools(skill: GenericSkill): Tool[];
```

Get valid target tools for a skill.

### buildTransformationPrompt

```typescript
function buildTransformationPrompt(
  skill: GenericSkill,
  targetTool: Tool,
  projectContext: ProjectAnalysis,
  userContext?: string,
  options?: PromptBuilderOptions
): string;
```

Build the transformation prompt without executing it.

## Writer

### writeSkill

```typescript
async function writeSkill(
  skill: TransformedSkill,
  formatter: Formatter,
  projectRoot: string,
  options?: WriteOptions
): Promise<SkillWriteResult>;
```

Write a transformed skill to the output directory.

**Parameters:**
- `skill` - The transformed skill to write
- `formatter` - Tool-specific formatter
- `projectRoot` - Project root path
- `options` - Write options

**Returns:** Write result with status

**Example:**

```typescript
import { 
  writeSkill, 
  CursorFormatter 
} from 'knowledge-builder';

const result = await writeSkill(
  transformedSkill,
  new CursorFormatter(),
  '/path/to/project',
  { dryRun: false, overwrite: true }
);

console.log(result.filesWritten);  // ['.cursor/rules/testing.md']
```

### WriteOptions

```typescript
interface WriteOptions {
  dryRun: boolean;         // Preview without writing
  overwrite: boolean;      // Overwrite existing files
  backupExisting: boolean; // Create .bak of existing files
  createDirs: boolean;     // Create directories if missing
}

const DEFAULT_WRITE_OPTIONS: WriteOptions = {
  dryRun: false,
  overwrite: true,
  backupExisting: false,
  createDirs: true
};
```

### WriteResult

```typescript
interface WriteResult {
  success: boolean;
  filesWritten: string[];
  filesSkipped: string[];
  errors: WriteError[];
  duration: number;          // milliseconds
  backupsCreated: string[];
}

interface WriteError {
  file: string;
  error: string;
}
```

### writeSkills

```typescript
async function writeSkills(
  skills: TransformedSkill[],
  formatter: Formatter,
  projectRoot: string,
  options?: WriteOptions
): Promise<SkillWriteResult[]>;
```

Write multiple skills for a single tool.

### previewWriteOnly

```typescript
async function previewWriteOnly(
  skill: TransformedSkill,
  formatter: Formatter,
  projectRoot: string
): Promise<PreviewResult>;
```

Preview what would be written without writing.

## Providers

### AIProvider Interface

```typescript
interface AIProvider {
  name: string;
  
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

Interface for AI provider implementations.

### getProvider

```typescript
function getProvider(
  name: AIProviderName,
  options?: { apiKey?: string; model?: string }
): AIProvider;
```

Create an AI provider instance.

**Parameters:**
- `name` - Provider name ('openai', 'claude', or 'gemini')
- `options.apiKey` - Override API key (instead of environment variable)
- `options.model` - Override model

**Returns:** AIProvider instance

**Throws:** Error if API key is not available

**Example:**

```typescript
import { getProvider } from 'knowledge-builder';

// Uses OPENAI_API_KEY environment variable
const openai = getProvider('openai');

// Override model
const gpt4 = getProvider('openai', { model: 'gpt-4o' });

// Use Claude
const claude = getProvider('claude');

// Custom API key
const custom = getProvider('openai', { apiKey: 'sk-...' });
```

### validateApiKey

```typescript
function validateApiKey(providerName: AIProviderName): boolean;
```

Validate that the API key for a provider is available.

**Throws:** Error if API key is not set

### hasApiKey

```typescript
function hasApiKey(providerName: AIProviderName): boolean;
```

Check if an API key is available for a provider.

### getAvailableProviders

```typescript
function getAvailableProviders(): AIProviderName[];
```

Get a list of providers with available API keys.

### Provider Implementations

#### OpenAIProvider

```typescript
import { OpenAIProvider } from 'knowledge-builder/providers';

const provider = new OpenAIProvider({
  apiKey: 'sk-...',
  model: 'gpt-4o-mini'  // default
});
```

**Default Model:** `gpt-4o-mini`

#### ClaudeProvider

```typescript
import { ClaudeProvider } from 'knowledge-builder/providers';

const provider = new ClaudeProvider({
  apiKey: 'sk-ant-...',
  model: 'claude-sonnet-4-20250514'  // default
});
```

**Default Model:** `claude-sonnet-4-20250514`

#### GeminiProvider

```typescript
import { GeminiProvider } from 'knowledge-builder/providers';

const provider = new GeminiProvider({
  apiKey: 'AI...',
  model: 'gemini-1.5-flash'  // default
});
```

**Default Model:** `gemini-1.5-flash`

## Formatters

### Formatter Interface

```typescript
interface Formatter {
  readonly tool: Tool;
  
  format(skill: TransformedSkill): FormattedOutput;
  
  getOutputPath(skillName: string, projectRoot: string): string;
}
```

Interface for tool-specific formatters.

### FormattedOutput

```typescript
interface FormattedOutput {
  files: OutputFile[];
}

interface OutputFile {
  path: string;     // Relative path from project root
  content: string;  // File content
}
```

### CursorFormatter

```typescript
import { CursorFormatter } from 'knowledge-builder/formatters';

const formatter = new CursorFormatter();

const output = formatter.format(transformedSkill);
// output.files[0].path === '.cursor/rules/testing.md'

const outputPath = formatter.getOutputPath('testing', '/project');
// outputPath === '/project/.cursor/rules/testing.md'
```

**Output Structure:**
```
.cursor/
  rules/
    {skill-name}.md
```

### KilocodeFormatter

```typescript
import { KilocodeFormatter } from 'knowledge-builder/formatters';

const formatter = new KilocodeFormatter();

const output = formatter.format(transformedSkill);
// output.files[0].path === '.kilocode/skills/testing/SKILL.md'
// output.files[1].path === '.kilocode/skills/testing/references/patterns.md'
```

**Output Structure:**
```
.kilocode/
  skills/
    {skill-name}/
      SKILL.md
      references/
        {ref-name}.md
      scripts/
        {script-name}.js
```

### ClaudeCodeFormatter

```typescript
import { ClaudeCodeFormatter } from 'knowledge-builder/formatters';

const formatter = new ClaudeCodeFormatter();
```

**Output Structure:**
```
.claude/
  commands/
    {skill-name}.md
```

### OpenClawFormatter

```typescript
import { OpenClawFormatter } from 'knowledge-builder/formatters';

const formatter = new OpenClawFormatter();
```

**Output Structure:**
```
.openclaw/
  skills/
    {skill-name}/
      SKILL.md
      references/
        {ref-name}.md
```

### AntigravityFormatter

```typescript
import { AntigravityFormatter } from 'knowledge-builder/formatters';

const formatter = new AntigravityFormatter();
```

**Output Structure:**
```
.antigravity/
  skills/
    {skill-name}.md
```

### Helper Functions

```typescript
// Convert skill name to file-safe name
function toFileName(name: string): string;
// 'Code Review' => 'code-review'

// Convert skill name to title case
function toTitleCase(name: string): string;
// 'code-review' => 'Code Review'
```

## Utilities

### Logger

```typescript
import { Logger, LogLevel } from 'knowledge-builder/utils';

const logger = new Logger({
  level: LogLevel.DEBUG,
  prefix: '[KnowledgeBuilder]',
  colors: true
});

logger.debug('Debug message');
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message');
```

### LogLevel

```typescript
enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  SILENT = 4
}
```

### Progress

```typescript
import { ProgressIndicator } from 'knowledge-builder/utils';

const progress = new ProgressIndicator({
  format: 'spinner',  // 'spinner' | 'dots' | 'bar'
  message: 'Processing...'
});

progress.start();
// ... do work
progress.stop();

// Update message
progress.update('New message');
```

### Summary

```typescript
import { formatSummary } from 'knowledge-builder/utils';

const summary = formatSummary({
  skillsProcessed: 5,
  filesWritten: 15,
  errors: [],
  duration: 1234
});

console.log(summary);
// Output:
// Skills processed: 5
// Files written: 15
// Duration: 1.23s
```

## Complete Example

Here's a complete example of using the API programmatically:

```typescript
import {
  analyzeProject,
  loadAllSkills,
  transformSkill,
  writeSkill,
  getProvider,
  CursorFormatter,
  KilocodeFormatter,
  type ProjectAnalysis,
  type GenericSkill,
  type TransformedSkill
} from 'knowledge-builder';

async function generateSkills(projectPath: string) {
  // 1. Analyze the project
  console.log('Analyzing project...');
  const analysis = await analyzeProject(projectPath);
  
  console.log('Tech stack:', analysis.techStack);
  console.log('Structure:', analysis.structure);
  
  // 2. Load skills from master repository
  console.log('Loading skills...');
  const skills = await loadAllSkills('./master');
  console.log(`Found ${skills.length} skills`);
  
  // 3. Get AI provider
  const provider = getProvider('openai');
  
  // 4. Transform and write for each tool
  const formatters = [
    new CursorFormatter(),
    new KilocodeFormatter()
  ];
  
  for (const formatter of formatters) {
    console.log(`Processing for ${formatter.tool}...`);
    
    for (const skill of skills) {
      // Check if skill targets this tool
      if (!skill.targets.includes(formatter.tool)) {
        continue;
      }
      
      // Transform the skill
      const transformed = await transformSkill(
        skill,
        formatter.tool,
        analysis,
        undefined,
        { provider }
      );
      
      // Write the skill
      const result = await writeSkill(
        transformed,
        formatter,
        projectPath,
        { overwrite: true, backupExisting: true }
      );
      
      console.log(`  ${skill.name}: ${result.filesWritten.length} files written`);
    }
  }
  
  console.log('Done!');
}

generateSkills('/path/to/project').catch(console.error);
```

## Error Handling

All functions throw typed errors:

```typescript
import { CLIError, ExitCode } from 'knowledge-builder/cli';

try {
  await transformSkill(...);
} catch (error) {
  if (error instanceof CLIError) {
    console.error(error.message);
    console.error('Exit code:', error.exitCode);
    console.error('Context:', error.context);
  }
}
```

### Exit Codes

```typescript
enum ExitCode {
  Success = 0,
  InvalidArgs = 1,
  ConfigError = 2,
  RuntimeError = 3,
  AIError = 4,
  IOError = 5
}