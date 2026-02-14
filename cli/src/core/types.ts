/**
 * Core type definitions for Knowledge Builder CLI
 * 
 * This module contains all TypeScript interfaces and types used throughout
 * the application. No external validation libraries are used - all runtime
 * validation is performed via type guards.
 */

// ============================================================================
// Tool Type
// ============================================================================

/**
 * Supported AI coding assistant tools
 */
export type Tool = 'cursor' | 'kilocode' | 'claude-code' | 'openclaw' | 'antigravity';

// ============================================================================
// Naming Conventions
// ============================================================================

/**
 * File naming convention patterns
 */
export type FileNamingConvention = 'camelCase' | 'snake_case' | 'kebab-case' | 'PascalCase';

/**
 * Variable naming convention patterns
 */
export type VariableNamingConvention = 'camelCase' | 'snake_case' | 'PascalCase';

/**
 * Component naming convention patterns
 */
export type ComponentNamingConvention = 'PascalCase' | 'camelCase';

/**
 * Detected naming conventions in a project
 */
export interface NamingConventions {
    files: FileNamingConvention;
    variables: VariableNamingConvention;
    components: ComponentNamingConvention;
}

// ============================================================================
// Project Analysis
// ============================================================================

/**
 * Detected technology stack information
 */
export interface TechStack {
    languages: string[];
    frameworks: string[];
    databases: string[];
    tools: string[];
}

/**
 * Project structure information
 */
export interface ProjectStructure {
    root: string;
    srcDir: string | null;
    testDir: string | null;
    configFiles: string[];
}

/**
 * Project conventions information
 */
export interface ProjectConventions {
    naming: NamingConventions;
    testPattern: string | null;
    folderStructure: string | null;
}

/**
 * Existing AI tool configuration status
 */
export interface ExistingConfig {
    hasCursor: boolean;
    hasKilocode: boolean;
    hasClaudeCode: boolean;
    hasOpenClaw: boolean;
    hasAntigravity: boolean;
}

/**
 * Complete project analysis result
 */
export interface ProjectAnalysis {
    techStack: TechStack;
    structure: ProjectStructure;
    conventions: ProjectConventions;
    existingConfig: ExistingConfig;
}

// ============================================================================
// Skills
// ============================================================================

/**
 * Reference to an external file or resource
 */
export interface Reference {
    name: string;
    path: string;
    content?: string;
}

/**
 * Executable script associated with a skill
 */
export interface Script {
    name: string;
    path: string;
    content?: string;
}

/**
 * Generic skill from the master/ directory
 * Tool-agnostic representation of a skill
 */
export interface GenericSkill {
    name: string;
    description: string;
    targets: Tool[];
    content: string;
    references: Reference[];
    scripts: Script[];
}

/**
 * Transformed skill after AI processing
 * Tool-specific representation ready for output
 */
export interface TransformedSkill {
    name: string;
    targetTool: Tool;
    content: string;
    references: Reference[];
    scripts: Script[];
}

// ============================================================================
// AI Provider
// ============================================================================

/**
 * Options for AI completion requests
 */
export interface CompletionOptions {
    temperature?: number;
    maxTokens?: number;
    systemPrompt?: string;
}

/**
 * AI provider interface for multi-provider support
 * Implementations: OpenAI, Claude, Gemini
 */
export interface AIProvider {
    name: string;
    streamCompletion(prompt: string, options?: CompletionOptions): AsyncIterable<string>;
    complete(prompt: string, options?: CompletionOptions): Promise<string>;
}

// ============================================================================
// CLI Options
// ============================================================================

/**
 * Supported AI provider names
 */
export type AIProviderName = 'openai' | 'claude' | 'gemini';

/**
 * Command-line interface options
 */
export interface CLIOptions {
    project: string;
    tools: Tool[];
    skills: string[];
    context: string | null;
    interactive: boolean;
    dryRun: boolean;
    update: boolean;
    config: string | null;
    provider: AIProviderName;
    stream: boolean;
}

// ============================================================================
// Type Guards
// ============================================================================

/**
 * Array of valid tool names for runtime validation
 */
const VALID_TOOLS: readonly Tool[] = [
    'cursor',
    'kilocode',
    'claude-code',
    'openclaw',
    'antigravity'
] as const;

/**
 * Array of valid AI provider names for runtime validation
 */
const VALID_PROVIDERS: readonly AIProviderName[] = [
    'openai',
    'claude',
    'gemini'
] as const;

/**
 * Array of valid file naming conventions
 */
const VALID_FILE_NAMING: readonly FileNamingConvention[] = [
    'camelCase',
    'snake_case',
    'kebab-case',
    'PascalCase'
] as const;

/**
 * Array of valid variable naming conventions
 */
const VALID_VARIABLE_NAMING: readonly VariableNamingConvention[] = [
    'camelCase',
    'snake_case',
    'PascalCase'
] as const;

/**
 * Array of valid component naming conventions
 */
const VALID_COMPONENT_NAMING: readonly ComponentNamingConvention[] = [
    'PascalCase',
    'camelCase'
] as const;

/**
 * Type guard for Tool type
 * Validates that a value is a valid Tool string
 */
export function isTool(value: unknown): value is Tool {
    return typeof value === 'string' && VALID_TOOLS.includes(value as Tool);
}

/**
 * Type guard for AIProviderName type
 * Validates that a value is a valid AI provider name
 */
export function isAIProviderName(value: unknown): value is AIProviderName {
    return typeof value === 'string' && VALID_PROVIDERS.includes(value as AIProviderName);
}

/**
 * Type guard for FileNamingConvention type
 */
export function isFileNamingConvention(value: unknown): value is FileNamingConvention {
    return typeof value === 'string' && VALID_FILE_NAMING.includes(value as FileNamingConvention);
}

/**
 * Type guard for VariableNamingConvention type
 */
export function isVariableNamingConvention(value: unknown): value is VariableNamingConvention {
    return typeof value === 'string' && VALID_VARIABLE_NAMING.includes(value as VariableNamingConvention);
}

/**
 * Type guard for ComponentNamingConvention type
 */
export function isComponentNamingConvention(value: unknown): value is ComponentNamingConvention {
    return typeof value === 'string' && VALID_COMPONENT_NAMING.includes(value as ComponentNamingConvention);
}

/**
 * Type guard for NamingConventions interface
 * Validates the naming conventions object structure
 */
export function isNamingConventions(value: unknown): value is NamingConventions {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'files' in obj &&
        'variables' in obj &&
        'components' in obj &&
        isFileNamingConvention(obj.files) &&
        isVariableNamingConvention(obj.variables) &&
        isComponentNamingConvention(obj.components)
    );
}

/**
 * Type guard for TechStack interface
 */
export function isTechStack(value: unknown): value is TechStack {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'languages' in obj &&
        'frameworks' in obj &&
        'databases' in obj &&
        'tools' in obj &&
        Array.isArray(obj.languages) &&
        Array.isArray(obj.frameworks) &&
        Array.isArray(obj.databases) &&
        Array.isArray(obj.tools) &&
        obj.languages.every((item): item is string => typeof item === 'string') &&
        obj.frameworks.every((item): item is string => typeof item === 'string') &&
        obj.databases.every((item): item is string => typeof item === 'string') &&
        obj.tools.every((item): item is string => typeof item === 'string')
    );
}

/**
 * Type guard for ProjectStructure interface
 */
export function isProjectStructure(value: unknown): value is ProjectStructure {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'root' in obj &&
        'srcDir' in obj &&
        'testDir' in obj &&
        'configFiles' in obj &&
        typeof obj.root === 'string' &&
        (obj.srcDir === null || typeof obj.srcDir === 'string') &&
        (obj.testDir === null || typeof obj.testDir === 'string') &&
        Array.isArray(obj.configFiles) &&
        obj.configFiles.every((item): item is string => typeof item === 'string')
    );
}

/**
 * Type guard for ExistingConfig interface
 */
export function isExistingConfig(value: unknown): value is ExistingConfig {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'hasCursor' in obj &&
        'hasKilocode' in obj &&
        'hasClaudeCode' in obj &&
        'hasOpenClaw' in obj &&
        'hasAntigravity' in obj &&
        typeof obj.hasCursor === 'boolean' &&
        typeof obj.hasKilocode === 'boolean' &&
        typeof obj.hasClaudeCode === 'boolean' &&
        typeof obj.hasOpenClaw === 'boolean' &&
        typeof obj.hasAntigravity === 'boolean'
    );
}

/**
 * Type guard for Reference interface
 */
export function isReference(value: unknown): value is Reference {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'name' in obj &&
        'path' in obj &&
        typeof obj.name === 'string' &&
        typeof obj.path === 'string' &&
        (obj.content === undefined || typeof obj.content === 'string')
    );
}

/**
 * Type guard for Script interface
 */
export function isScript(value: unknown): value is Script {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'name' in obj &&
        'path' in obj &&
        typeof obj.name === 'string' &&
        typeof obj.path === 'string' &&
        (obj.content === undefined || typeof obj.content === 'string')
    );
}

/**
 * Type guard for GenericSkill interface
 */
export function isGenericSkill(value: unknown): value is GenericSkill {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'name' in obj &&
        'description' in obj &&
        'targets' in obj &&
        'content' in obj &&
        'references' in obj &&
        'scripts' in obj &&
        typeof obj.name === 'string' &&
        typeof obj.description === 'string' &&
        Array.isArray(obj.targets) &&
        obj.targets.every(isTool) &&
        typeof obj.content === 'string' &&
        Array.isArray(obj.references) &&
        obj.references.every(isReference) &&
        Array.isArray(obj.scripts) &&
        obj.scripts.every(isScript)
    );
}

/**
 * Type guard for TransformedSkill interface
 */
export function isTransformedSkill(value: unknown): value is TransformedSkill {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'name' in obj &&
        'targetTool' in obj &&
        'content' in obj &&
        'references' in obj &&
        'scripts' in obj &&
        typeof obj.name === 'string' &&
        isTool(obj.targetTool) &&
        typeof obj.content === 'string' &&
        Array.isArray(obj.references) &&
        obj.references.every(isReference) &&
        Array.isArray(obj.scripts) &&
        obj.scripts.every(isScript)
    );
}

/**
 * Type guard for CLIOptions interface
 * Validates the complete CLI options object structure
 */
export function isCLIOptions(value: unknown): value is CLIOptions {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    // Check required string fields
    if (
        typeof obj.project !== 'string' ||
        !Array.isArray(obj.skills) ||
        !obj.skills.every((item): item is string => typeof item === 'string')
    ) {
        return false;
    }

    // Check tools array
    if (!Array.isArray(obj.tools) || !obj.tools.every(isTool)) {
        return false;
    }

    // Check context (string or null)
    if (obj.context !== null && typeof obj.context !== 'string') {
        return false;
    }

    // Check boolean fields
    if (
        typeof obj.interactive !== 'boolean' ||
        typeof obj.dryRun !== 'boolean' ||
        typeof obj.update !== 'boolean' ||
        typeof obj.stream !== 'boolean'
    ) {
        return false;
    }

    // Check config (string or null)
    if (obj.config !== null && typeof obj.config !== 'string') {
        return false;
    }

    // Check provider
    if (!isAIProviderName(obj.provider)) {
        return false;
    }

    return true;
}

/**
 * Type guard for ProjectAnalysis interface
 * Validates the complete project analysis result
 */
export function isProjectAnalysis(value: unknown): value is ProjectAnalysis {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'techStack' in obj &&
        'structure' in obj &&
        'conventions' in obj &&
        'existingConfig' in obj &&
        isTechStack(obj.techStack) &&
        isProjectStructure(obj.structure) &&
        isProjectConventions(obj.conventions) &&
        isExistingConfig(obj.existingConfig)
    );
}

/**
 * Type guard for ProjectConventions interface
 */
export function isProjectConventions(value: unknown): value is ProjectConventions {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        'naming' in obj &&
        'testPattern' in obj &&
        'folderStructure' in obj &&
        isNamingConventions(obj.naming) &&
        (obj.testPattern === null || typeof obj.testPattern === 'string') &&
        (obj.folderStructure === null || typeof obj.folderStructure === 'string')
    );
}

/**
 * Type guard for CompletionOptions interface
 */
export function isCompletionOptions(value: unknown): value is CompletionOptions {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    // All fields are optional, so we just need to validate types if present
    if (obj.temperature !== undefined && typeof obj.temperature !== 'number') {
        return false;
    }

    if (obj.maxTokens !== undefined && typeof obj.maxTokens !== 'number') {
        return false;
    }

    if (obj.systemPrompt !== undefined && typeof obj.systemPrompt !== 'string') {
        return false;
    }

    return true;
}
