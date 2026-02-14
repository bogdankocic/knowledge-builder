/**
 * Convention Detection Module
 * 
 * Detects naming conventions, test patterns, and coding patterns
 * by analyzing existing files in the project.
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';
import type { ProjectConventions, NamingConventions } from '../index.js';

// ============================================================================
// Constants
// ============================================================================

/**
 * Test file patterns to detect
 */
const TEST_PATTERNS = [
    // JavaScript/TypeScript
    { pattern: '.test.ts', lang: 'TypeScript' },
    { pattern: '.test.js', lang: 'JavaScript' },
    { pattern: '.spec.ts', lang: 'TypeScript' },
    { pattern: '.spec.js', lang: 'JavaScript' },
    { pattern: '.test.tsx', lang: 'TypeScript React' },
    { pattern: '.spec.tsx', lang: 'TypeScript React' },
    // Python
    { pattern: '_test.py', lang: 'Python' },
    { pattern: 'test_', lang: 'Python' },
    // Go
    { pattern: '_test.go', lang: 'Go' },
    // Ruby
    { pattern: '_spec.rb', lang: 'Ruby' },
    { pattern: '_test.rb', lang: 'Ruby' },
    // Java
    { pattern: 'Test.java', lang: 'Java' },
    { pattern: 'Tests.java', lang: 'Java' },
];

/**
 * Source file extensions to analyze
 */
const SOURCE_EXTENSIONS = [
    '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
    '.py', '.go', '.rs', '.java', '.kt', '.rb', '.php',
];

// ============================================================================
// File System Utilities
// ============================================================================

/**
 * Recursively collect files with given extensions
 */
async function collectFiles(
    dirPath: string,
    extensions: string[],
    maxDepth: number = 3,
    currentDepth: number = 0
): Promise<string[]> {
    if (currentDepth >= maxDepth) {
        return [];
    }

    const files: string[] = [];

    try {
        const entries = await readdir(dirPath, { withFileTypes: true });

        for (const entry of entries) {
            // Skip hidden directories and common non-source directories
            if (entry.name.startsWith('.') ||
                ['node_modules', 'dist', 'build', 'out', 'vendor', '__pycache__', 'venv', '.venv'].includes(entry.name)) {
                continue;
            }

            const fullPath = join(dirPath, entry.name);

            if (entry.isDirectory()) {
                const subFiles = await collectFiles(fullPath, extensions, maxDepth, currentDepth + 1);
                files.push(...subFiles);
            } else if (entry.isFile()) {
                const ext = extname(entry.name);
                if (extensions.includes(ext)) {
                    files.push(fullPath);
                }
            }
        }
    } catch {
        // Ignore permission errors, etc.
    }

    return files;
}

// ============================================================================
// Naming Convention Detection
// ============================================================================

/**
 * Detect naming convention from a string
 */
function detectNamingConvention(name: string): 'camelCase' | 'snake_case' | 'kebab-case' | 'PascalCase' {
    // Remove extension
    const base = basename(name, extname(name));

    if (!base) {
        return 'kebab-case'; // Default
    }

    // Check for kebab-case
    if (base.includes('-') && base.toLowerCase() === base) {
        return 'kebab-case';
    }

    // Check for snake_case
    if (base.includes('_') && base.toLowerCase() === base) {
        return 'snake_case';
    }

    // Check for PascalCase
    if (/^[A-Z][a-zA-Z0-9]*$/.test(base)) {
        return 'PascalCase';
    }

    // Check for camelCase
    if (/^[a-z][a-zA-Z0-9]*$/.test(base)) {
        return 'camelCase';
    }

    // Default based on common patterns
    if (base.includes('-')) {
        return 'kebab-case';
    }
    if (base.includes('_')) {
        return 'snake_case';
    }

    return 'camelCase';
}

/**
 * Analyze file naming conventions
 */
async function analyzeFileNaming(projectPath: string): Promise<'camelCase' | 'snake_case' | 'kebab-case' | 'PascalCase'> {
    const files = await collectFiles(projectPath, SOURCE_EXTENSIONS);

    if (files.length === 0) {
        return 'kebab-case'; // Default
    }

    const conventions: Record<string, number> = {
        'camelCase': 0,
        'snake_case': 0,
        'kebab-case': 0,
        'PascalCase': 0,
    };

    for (const file of files) {
        const fileName = basename(file);
        const convention = detectNamingConvention(fileName);
        if (conventions[convention] !== undefined) {
            conventions[convention]++;
        }
    }

    // Find the most common convention
    let maxCount = 0;
    let dominantConvention: 'camelCase' | 'snake_case' | 'kebab-case' | 'PascalCase' = 'kebab-case';

    for (const [convention, count] of Object.entries(conventions)) {
        if (count > maxCount) {
            maxCount = count;
            dominantConvention = convention as typeof dominantConvention;
        }
    }

    return dominantConvention;
}

/**
 * Analyze variable naming conventions from source code
 */
async function analyzeVariableNaming(projectPath: string): Promise<'camelCase' | 'snake_case' | 'PascalCase'> {
    const files = await collectFiles(projectPath, ['.ts', '.tsx', '.js', '.jsx']);

    if (files.length === 0) {
        return 'camelCase'; // Default for JS/TS
    }

    let camelCaseCount = 0;
    let snakeCaseCount = 0;
    let pascalCaseCount = 0;

    // Sample up to 10 files
    const sampleFiles = files.slice(0, 10);

    for (const file of sampleFiles) {
        try {
            const content = await readFile(file, 'utf-8');

            // Look for variable declarations
            const varPatterns = [
                /(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)/g,
                /function\s+([a-zA-Z_][a-zA-Z0-9_]*)/g,
            ];

            for (const pattern of varPatterns) {
                let match;
                while ((match = pattern.exec(content)) !== null) {
                    const name = match[1];

                    if (!name) {
                        continue;
                    }

                    // Skip common keywords and very short names
                    if (name.length <= 2 || ['if', 'for', 'let', 'const', 'var', 'function'].includes(name)) {
                        continue;
                    }

                    if (/^[a-z][a-zA-Z0-9]*$/.test(name)) {
                        camelCaseCount++;
                    } else if (/^[a-z][a-z0-9_]*$/.test(name)) {
                        snakeCaseCount++;
                    } else if (/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
                        pascalCaseCount++;
                    }
                }
            }
        } catch {
            // Ignore read errors
        }
    }

    // Determine dominant convention
    const total = camelCaseCount + snakeCaseCount + pascalCaseCount;

    if (total === 0) {
        return 'camelCase';
    }

    if (camelCaseCount >= snakeCaseCount && camelCaseCount >= pascalCaseCount) {
        return 'camelCase';
    }

    if (snakeCaseCount >= pascalCaseCount) {
        return 'snake_case';
    }

    return 'PascalCase';
}

/**
 * Analyze component naming conventions
 */
async function analyzeComponentNaming(projectPath: string): Promise<'PascalCase' | 'camelCase'> {
    const files = await collectFiles(projectPath, ['.tsx', '.jsx']);

    if (files.length === 0) {
        return 'PascalCase'; // React convention
    }

    let pascalCaseCount = 0;
    let camelCaseCount = 0;

    for (const file of files) {
        const fileName = basename(file, extname(file));

        // Check if filename is PascalCase (component convention)
        if (/^[A-Z][a-zA-Z0-9]*$/.test(fileName)) {
            pascalCaseCount++;
        } else if (/^[a-z][a-zA-Z0-9]*$/.test(fileName)) {
            camelCaseCount++;
        }
    }

    return pascalCaseCount >= camelCaseCount ? 'PascalCase' : 'camelCase';
}

/**
 * Detect naming conventions
 */
export async function detectNamingConventions(projectPath: string): Promise<NamingConventions> {
    const [files, variables, components] = await Promise.all([
        analyzeFileNaming(projectPath),
        analyzeVariableNaming(projectPath),
        analyzeComponentNaming(projectPath),
    ]);

    return {
        files,
        variables,
        components,
    };
}

// ============================================================================
// Test Pattern Detection
// ============================================================================

/**
 * Detect test file pattern
 */
async function detectTestPattern(projectPath: string): Promise<string | null> {
    const files = await collectFiles(projectPath, SOURCE_EXTENSIONS);

    const patternCounts: Record<string, number> = {};

    for (const file of files) {
        const fileName = basename(file);

        for (const { pattern } of TEST_PATTERNS) {
            if (fileName.includes(pattern)) {
                patternCounts[pattern] = (patternCounts[pattern] || 0) + 1;
            }
        }
    }

    // Find the most common pattern
    let maxCount = 0;
    let dominantPattern: string | null = null;

    for (const [pattern, count] of Object.entries(patternCounts)) {
        if (count > maxCount) {
            maxCount = count;
            dominantPattern = pattern;
        }
    }

    // Convert to glob pattern
    if (dominantPattern) {
        if (dominantPattern.startsWith('.')) {
            return `*${dominantPattern}`;
        } else if (dominantPattern.endsWith('.')) {
            return `${dominantPattern}*`;
        } else {
            return `*${dominantPattern}*`;
        }
    }

    return null;
}

// ============================================================================
// Folder Structure Detection
// ============================================================================

/**
 * Detect folder structure pattern (imported from structure.ts)
 */
async function detectFolderStructure(projectPath: string): Promise<string | null> {
    // DDD patterns
    const dddDirs = ['domain', 'application', 'infrastructure', 'entities', 'usecases', 'repositories'];
    // MVC patterns
    const mvcDirs = ['models', 'views', 'controllers'];
    // Feature patterns
    const featureDirs = ['features', 'modules', 'components', 'pages'];

    try {
        const entries = await readdir(projectPath, { withFileTypes: true });
        const dirs = entries
            .filter(e => e.isDirectory() && !e.name.startsWith('.'))
            .map(e => e.name.toLowerCase());

        // Check for DDD
        const dddMatches = dddDirs.filter(d => dirs.includes(d)).length;
        if (dddMatches >= 2) {
            return 'DDD';
        }

        // Check for MVC
        const mvcMatches = mvcDirs.filter(d => dirs.includes(d)).length;
        if (mvcMatches >= 2) {
            return 'MVC';
        }

        // Check for Feature-based
        const featureMatches = featureDirs.filter(d => dirs.includes(d)).length;
        if (featureMatches >= 1) {
            return 'Feature-based';
        }

        // Check for src directory (standard structure)
        if (dirs.includes('src')) {
            return 'Standard';
        }

        return null;
    } catch {
        return null;
    }
}

// ============================================================================
// Main Detection Function
// ============================================================================

/**
 * Detect project conventions
 * 
 * Analyzes existing files to determine naming conventions,
 * test patterns, and folder structure patterns.
 */
export async function detectConventions(projectPath: string): Promise<ProjectConventions> {
    const [naming, testPattern, folderStructure] = await Promise.all([
        detectNamingConventions(projectPath),
        detectTestPattern(projectPath),
        detectFolderStructure(projectPath),
    ]);

    return {
        naming,
        testPattern,
        folderStructure,
    };
}