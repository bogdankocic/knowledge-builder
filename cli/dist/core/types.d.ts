/**
 * Core type definitions for Knowledge Builder CLI
 *
 * This module contains all TypeScript interfaces and types used throughout
 * the application. No external validation libraries are used - all runtime
 * validation is performed via type guards.
 */
/**
 * Supported AI coding assistant tools
 */
export type Tool = 'cursor' | 'kilocode' | 'claude-code' | 'openclaw' | 'antigravity';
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
/**
 * Type guard for Tool type
 * Validates that a value is a valid Tool string
 */
export declare function isTool(value: unknown): value is Tool;
/**
 * Type guard for AIProviderName type
 * Validates that a value is a valid AI provider name
 */
export declare function isAIProviderName(value: unknown): value is AIProviderName;
/**
 * Type guard for FileNamingConvention type
 */
export declare function isFileNamingConvention(value: unknown): value is FileNamingConvention;
/**
 * Type guard for VariableNamingConvention type
 */
export declare function isVariableNamingConvention(value: unknown): value is VariableNamingConvention;
/**
 * Type guard for ComponentNamingConvention type
 */
export declare function isComponentNamingConvention(value: unknown): value is ComponentNamingConvention;
/**
 * Type guard for NamingConventions interface
 * Validates the naming conventions object structure
 */
export declare function isNamingConventions(value: unknown): value is NamingConventions;
/**
 * Type guard for TechStack interface
 */
export declare function isTechStack(value: unknown): value is TechStack;
/**
 * Type guard for ProjectStructure interface
 */
export declare function isProjectStructure(value: unknown): value is ProjectStructure;
/**
 * Type guard for ExistingConfig interface
 */
export declare function isExistingConfig(value: unknown): value is ExistingConfig;
/**
 * Type guard for Reference interface
 */
export declare function isReference(value: unknown): value is Reference;
/**
 * Type guard for Script interface
 */
export declare function isScript(value: unknown): value is Script;
/**
 * Type guard for GenericSkill interface
 */
export declare function isGenericSkill(value: unknown): value is GenericSkill;
/**
 * Type guard for TransformedSkill interface
 */
export declare function isTransformedSkill(value: unknown): value is TransformedSkill;
/**
 * Type guard for CLIOptions interface
 * Validates the complete CLI options object structure
 */
export declare function isCLIOptions(value: unknown): value is CLIOptions;
/**
 * Type guard for ProjectAnalysis interface
 * Validates the complete project analysis result
 */
export declare function isProjectAnalysis(value: unknown): value is ProjectAnalysis;
/**
 * Type guard for ProjectConventions interface
 */
export declare function isProjectConventions(value: unknown): value is ProjectConventions;
/**
 * Type guard for CompletionOptions interface
 */
export declare function isCompletionOptions(value: unknown): value is CompletionOptions;
//# sourceMappingURL=types.d.ts.map