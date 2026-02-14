/**
 * Core type definitions for Knowledge Builder CLI
 *
 * This module contains all TypeScript interfaces and types used throughout
 * the application. No external validation libraries are used - all runtime
 * validation is performed via type guards.
 */
// ============================================================================
// Type Guards
// ============================================================================
/**
 * Array of valid tool names for runtime validation
 */
const VALID_TOOLS = [
    'cursor',
    'kilocode',
    'claude-code',
    'openclaw',
    'antigravity'
];
/**
 * Array of valid AI provider names for runtime validation
 */
const VALID_PROVIDERS = [
    'openai',
    'claude',
    'gemini'
];
/**
 * Array of valid file naming conventions
 */
const VALID_FILE_NAMING = [
    'camelCase',
    'snake_case',
    'kebab-case',
    'PascalCase'
];
/**
 * Array of valid variable naming conventions
 */
const VALID_VARIABLE_NAMING = [
    'camelCase',
    'snake_case',
    'PascalCase'
];
/**
 * Array of valid component naming conventions
 */
const VALID_COMPONENT_NAMING = [
    'PascalCase',
    'camelCase'
];
/**
 * Type guard for Tool type
 * Validates that a value is a valid Tool string
 */
export function isTool(value) {
    return typeof value === 'string' && VALID_TOOLS.includes(value);
}
/**
 * Type guard for AIProviderName type
 * Validates that a value is a valid AI provider name
 */
export function isAIProviderName(value) {
    return typeof value === 'string' && VALID_PROVIDERS.includes(value);
}
/**
 * Type guard for FileNamingConvention type
 */
export function isFileNamingConvention(value) {
    return typeof value === 'string' && VALID_FILE_NAMING.includes(value);
}
/**
 * Type guard for VariableNamingConvention type
 */
export function isVariableNamingConvention(value) {
    return typeof value === 'string' && VALID_VARIABLE_NAMING.includes(value);
}
/**
 * Type guard for ComponentNamingConvention type
 */
export function isComponentNamingConvention(value) {
    return typeof value === 'string' && VALID_COMPONENT_NAMING.includes(value);
}
/**
 * Type guard for NamingConventions interface
 * Validates the naming conventions object structure
 */
export function isNamingConventions(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('files' in obj &&
        'variables' in obj &&
        'components' in obj &&
        isFileNamingConvention(obj.files) &&
        isVariableNamingConvention(obj.variables) &&
        isComponentNamingConvention(obj.components));
}
/**
 * Type guard for TechStack interface
 */
export function isTechStack(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('languages' in obj &&
        'frameworks' in obj &&
        'databases' in obj &&
        'tools' in obj &&
        Array.isArray(obj.languages) &&
        Array.isArray(obj.frameworks) &&
        Array.isArray(obj.databases) &&
        Array.isArray(obj.tools) &&
        obj.languages.every((item) => typeof item === 'string') &&
        obj.frameworks.every((item) => typeof item === 'string') &&
        obj.databases.every((item) => typeof item === 'string') &&
        obj.tools.every((item) => typeof item === 'string'));
}
/**
 * Type guard for ProjectStructure interface
 */
export function isProjectStructure(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('root' in obj &&
        'srcDir' in obj &&
        'testDir' in obj &&
        'configFiles' in obj &&
        typeof obj.root === 'string' &&
        (obj.srcDir === null || typeof obj.srcDir === 'string') &&
        (obj.testDir === null || typeof obj.testDir === 'string') &&
        Array.isArray(obj.configFiles) &&
        obj.configFiles.every((item) => typeof item === 'string'));
}
/**
 * Type guard for ExistingConfig interface
 */
export function isExistingConfig(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('hasCursor' in obj &&
        'hasKilocode' in obj &&
        'hasClaudeCode' in obj &&
        'hasOpenClaw' in obj &&
        'hasAntigravity' in obj &&
        typeof obj.hasCursor === 'boolean' &&
        typeof obj.hasKilocode === 'boolean' &&
        typeof obj.hasClaudeCode === 'boolean' &&
        typeof obj.hasOpenClaw === 'boolean' &&
        typeof obj.hasAntigravity === 'boolean');
}
/**
 * Type guard for Reference interface
 */
export function isReference(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('name' in obj &&
        'path' in obj &&
        typeof obj.name === 'string' &&
        typeof obj.path === 'string' &&
        (obj.content === undefined || typeof obj.content === 'string'));
}
/**
 * Type guard for Script interface
 */
export function isScript(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('name' in obj &&
        'path' in obj &&
        typeof obj.name === 'string' &&
        typeof obj.path === 'string' &&
        (obj.content === undefined || typeof obj.content === 'string'));
}
/**
 * Type guard for GenericSkill interface
 */
export function isGenericSkill(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('name' in obj &&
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
        obj.scripts.every(isScript));
}
/**
 * Type guard for TransformedSkill interface
 */
export function isTransformedSkill(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('name' in obj &&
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
        obj.scripts.every(isScript));
}
/**
 * Type guard for CLIOptions interface
 * Validates the complete CLI options object structure
 */
export function isCLIOptions(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    // Check required string fields
    if (typeof obj.project !== 'string' ||
        !Array.isArray(obj.skills) ||
        !obj.skills.every((item) => typeof item === 'string')) {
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
    if (typeof obj.interactive !== 'boolean' ||
        typeof obj.dryRun !== 'boolean' ||
        typeof obj.update !== 'boolean' ||
        typeof obj.stream !== 'boolean') {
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
export function isProjectAnalysis(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('techStack' in obj &&
        'structure' in obj &&
        'conventions' in obj &&
        'existingConfig' in obj &&
        isTechStack(obj.techStack) &&
        isProjectStructure(obj.structure) &&
        isProjectConventions(obj.conventions) &&
        isExistingConfig(obj.existingConfig));
}
/**
 * Type guard for ProjectConventions interface
 */
export function isProjectConventions(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
    return ('naming' in obj &&
        'testPattern' in obj &&
        'folderStructure' in obj &&
        isNamingConventions(obj.naming) &&
        (obj.testPattern === null || typeof obj.testPattern === 'string') &&
        (obj.folderStructure === null || typeof obj.folderStructure === 'string'));
}
/**
 * Type guard for CompletionOptions interface
 */
export function isCompletionOptions(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const obj = value;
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
//# sourceMappingURL=types.js.map