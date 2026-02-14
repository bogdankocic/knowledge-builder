/**
 * Structure Detection Module
 * 
 * Detects project structure including source directories, test directories,
 * config files, and folder structure patterns.
 */

import { readdir, access, stat, readFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { constants } from 'node:fs';
import type { ProjectStructure } from '../index.js';

// ============================================================================
// Constants
// ============================================================================

/**
 * Common source directory names
 */
const SRC_DIR_NAMES = [
    'src',
    'lib',
    'app',
    'apps',
    'packages',
    'source',
    'main',
    'server',
    'client',
    'web',
    'frontend',
    'backend',
    'api',
];

/**
 * Common test directory names
 */
const TEST_DIR_NAMES = [
    'test',
    'tests',
    '__tests__',
    'spec',
    'specs',
    '__spec__',
    'testing',
];

/**
 * Common config file patterns
 */
const CONFIG_FILES = [
    // JavaScript/TypeScript
    'tsconfig.json',
    'tsconfig.base.json',
    'jsconfig.json',
    'package.json',
    '.eslintrc',
    '.eslintrc.js',
    '.eslintrc.json',
    '.eslintrc.yaml',
    '.eslintrc.yml',
    '.prettierrc',
    '.prettierrc.js',
    '.prettierrc.json',
    '.prettierrc.yaml',
    '.prettierrc.yml',
    'prettier.config.js',
    '.stylelintrc',
    '.stylelintrc.js',
    '.stylelintrc.json',
    'babel.config.js',
    'babel.config.json',
    '.babelrc',
    '.babelrc.js',
    '.babelrc.json',
    'rollup.config.js',
    'rollup.config.ts',
    'vite.config.js',
    'vite.config.ts',
    'webpack.config.js',
    'webpack.config.ts',
    'vitest.config.ts',
    'vitest.config.js',
    'jest.config.js',
    'jest.config.ts',
    'playwright.config.ts',
    'cypress.config.ts',
    'cypress.config.js',
    // Python
    'pyproject.toml',
    'setup.py',
    'setup.cfg',
    'tox.ini',
    'pytest.ini',
    '.flake8',
    '.pylintrc',
    'mypy.ini',
    '.mypy.ini',
    // Go
    'go.mod',
    'go.sum',
    // Rust
    'Cargo.toml',
    'Cargo.lock',
    // Ruby
    'Gemfile',
    '.rubocop.yml',
    // PHP
    'composer.json',
    'phpunit.xml',
    // Java
    'pom.xml',
    'build.gradle',
    'build.gradle.kts',
    // General
    '.editorconfig',
    '.gitignore',
    '.dockerignore',
    'Makefile',
    'docker-compose.yml',
    'docker-compose.yaml',
    '.env.example',
    '.env.template',
    'renovate.json',
    '.renovaterc',
    '.renovaterc.json',
    'dependabot.yml',
];

/**
 * DDD (Domain-Driven Design) folder patterns
 */
const DDD_PATTERNS = [
    'domain',
    'application',
    'infrastructure',
    'interfaces',
    'entities',
    'usecases',
    'repositories',
    'services',
    'value-objects',
    'aggregates',
    'factories',
    'events',
];

/**
 * MVC folder patterns
 */
const MVC_PATTERNS = [
    'models',
    'views',
    'controllers',
    'helpers',
    'middlewares',
];

/**
 * Feature-based folder patterns
 */
const FEATURE_PATTERNS = [
    'features',
    'modules',
    'components',
    'pages',
    'routes',
    'screens',
];

// ============================================================================
// File System Utilities
// ============================================================================

/**
 * Check if a path exists
 */
async function pathExists(path: string): Promise<boolean> {
    try {
        await access(path, constants.F_OK);
        return true;
    } catch {
        return false;
    }
}

/**
 * Check if a path is a directory
 */
async function isDirectory(path: string): Promise<boolean> {
    try {
        const stats = await stat(path);
        return stats.isDirectory();
    } catch {
        return false;
    }
}

/**
 * List directory contents
 */
async function listDirectory(dirPath: string): Promise<string[]> {
    try {
        const entries = await readdir(dirPath, { withFileTypes: true });
        return entries.map(entry => entry.name);
    } catch {
        return [];
    }
}

/**
 * List directory contents with type info
 */
async function listDirectoryWithTypes(dirPath: string): Promise<{ name: string; isDir: boolean }[]> {
    try {
        const entries = await readdir(dirPath, { withFileTypes: true });
        return entries.map(entry => ({
            name: entry.name,
            isDir: entry.isDirectory(),
        }));
    } catch {
        return [];
    }
}

// ============================================================================
// Source Directory Detection
// ============================================================================

/**
 * Find the main source directory
 */
async function findSourceDir(projectPath: string): Promise<string | null> {
    const entries = await listDirectoryWithTypes(projectPath);
    const dirs = entries.filter(e => e.isDir && !e.name.startsWith('.'));

    // Check for common source directory names
    for (const srcName of SRC_DIR_NAMES) {
        const dir = dirs.find(d => d.name === srcName);
        if (dir) {
            const fullPath = join(projectPath, dir.name);
            // Verify it contains actual source files
            if (await hasSourceFiles(fullPath)) {
                return fullPath;
            }
        }
    }

    // If no standard src dir, check if root contains source files
    if (await hasSourceFiles(projectPath)) {
        return projectPath;
    }

    return null;
}

/**
 * Check if a directory contains source files
 */
async function hasSourceFiles(dirPath: string): Promise<boolean> {
    const entries = await listDirectory(dirPath);

    const sourceExtensions = [
        '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
        '.py', '.go', '.rs', '.java', '.kt', '.rb', '.php',
        '.cs', '.cpp', '.c', '.swift', '.scala', '.ex', '.exs',
        '.erl', '.hs', '.lua', '.dart',
    ];

    for (const entry of entries) {
        for (const ext of sourceExtensions) {
            if (entry.endsWith(ext)) {
                return true;
            }
        }
    }

    // Also check subdirectories recursively (one level)
    for (const entry of entries) {
        const subPath = join(dirPath, entry);
        if (await isDirectory(subPath)) {
            const subEntries = await listDirectory(subPath);
            for (const subEntry of subEntries) {
                for (const ext of sourceExtensions) {
                    if (subEntry.endsWith(ext)) {
                        return true;
                    }
                }
            }
        }
    }

    return false;
}

// ============================================================================
// Test Directory Detection
// ============================================================================

/**
 * Find the test directory
 */
async function findTestDir(projectPath: string): Promise<string | null> {
    const entries = await listDirectoryWithTypes(projectPath);
    const dirs = entries.filter(e => e.isDir && !e.name.startsWith('.'));

    // Check for common test directory names
    for (const testName of TEST_DIR_NAMES) {
        const dir = dirs.find(d => d.name === testName);
        if (dir) {
            const fullPath = join(projectPath, dir.name);
            if (await hasTestFiles(fullPath)) {
                return fullPath;
            }
        }
    }

    // Check for test files in source directory
    const srcDir = await findSourceDir(projectPath);
    if (srcDir) {
        const srcEntries = await listDirectoryWithTypes(srcDir);
        for (const entry of srcEntries) {
            if (entry.isDir && TEST_DIR_NAMES.includes(entry.name)) {
                return join(srcDir, entry.name);
            }
        }
    }

    return null;
}

/**
 * Check if a directory contains test files
 */
async function hasTestFiles(dirPath: string): Promise<boolean> {
    const entries = await listDirectory(dirPath);

    const testPatterns = [
        '.test.', '.spec.', '_test.', '_spec.',
        'test_', 'spec_', '.test_', '.spec_',
    ];

    for (const entry of entries) {
        for (const pattern of testPatterns) {
            if (entry.includes(pattern)) {
                return true;
            }
        }
    }

    // Check subdirectories
    for (const entry of entries) {
        const subPath = join(dirPath, entry);
        if (await isDirectory(subPath)) {
            if (await hasTestFiles(subPath)) {
                return true;
            }
        }
    }

    return false;
}

// ============================================================================
// Config File Detection
// ============================================================================

/**
 * Find all config files in the project
 */
async function findConfigFiles(projectPath: string): Promise<string[]> {
    const foundConfigs: string[] = [];

    for (const configFile of CONFIG_FILES) {
        const configPath = join(projectPath, configFile);
        if (await pathExists(configPath)) {
            foundConfigs.push(configFile);
        }
    }

    // Also check for .github directory
    const githubDir = join(projectPath, '.github');
    if (await pathExists(githubDir)) {
        const githubEntries = await listDirectory(githubDir);
        for (const entry of githubEntries) {
            foundConfigs.push(`.github/${entry}`);
        }
    }

    return foundConfigs;
}

// ============================================================================
// Folder Structure Pattern Detection
// ============================================================================

/**
 * Detect the folder structure pattern
 */
async function detectFolderStructure(projectPath: string): Promise<string | null> {
    const srcDir = await findSourceDir(projectPath);
    const basePath = srcDir || projectPath;
    const entries = await listDirectory(basePath);
    const lowerEntries = entries.map(e => e.toLowerCase());

    // Count matches for each pattern
    const dddMatches = DDD_PATTERNS.filter(p =>
        lowerEntries.includes(p) || lowerEntries.includes(p.replace('-', ''))
    ).length;

    const mvcMatches = MVC_PATTERNS.filter(p =>
        lowerEntries.includes(p)
    ).length;

    const featureMatches = FEATURE_PATTERNS.filter(p =>
        lowerEntries.includes(p)
    ).length;

    // Determine the most likely pattern
    const threshold = 2; // Minimum matches to consider a pattern

    if (dddMatches >= threshold && dddMatches > mvcMatches && dddMatches > featureMatches) {
        return 'DDD';
    }

    if (mvcMatches >= threshold && mvcMatches > featureMatches) {
        return 'MVC';
    }

    if (featureMatches >= threshold) {
        return 'Feature-based';
    }

    // Check for flat structure
    let hasSubDirs = false;
    for (const entry of entries) {
        const subPath = join(basePath, entry);
        if (await isDirectory(subPath)) {
            hasSubDirs = true;
            break;
        }
    }

    if (!hasSubDirs) {
        return 'Flat';
    }

    // Check for monorepo
    const packageJsonPath = join(projectPath, 'package.json');
    if (await pathExists(packageJsonPath)) {
        try {
            const content = await readFile(packageJsonPath, 'utf-8');
            const pkg = JSON.parse(content);
            if (pkg.workspaces || (pkg.private === true &&
                (await listDirectory(projectPath)).some(d =>
                    SRC_DIR_NAMES.includes(d.toLowerCase())
                ))) {
                return 'Monorepo';
            }
        } catch {
            // Ignore parse errors
        }
    }

    return null;
}

// ============================================================================
// Main Detection Function
// ============================================================================

/**
 * Detect project structure
 * 
 * Analyzes the project directory to find source directories, test directories,
 * config files, and folder structure patterns.
 */
export async function detectStructure(projectPath: string): Promise<ProjectStructure> {
    const [srcDir, testDir, configFiles] = await Promise.all([
        findSourceDir(projectPath),
        findTestDir(projectPath),
        findConfigFiles(projectPath),
    ]);

    return {
        root: projectPath,
        srcDir,
        testDir,
        configFiles,
    };
}

/**
 * Detect folder structure pattern
 * 
 * This is a separate function as it may be called independently
 * and requires more complex analysis.
 */
export async function detectStructurePattern(projectPath: string): Promise<string | null> {
    return detectFolderStructure(projectPath);
}