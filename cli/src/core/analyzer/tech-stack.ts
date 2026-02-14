/**
 * Tech Stack Detection Module
 * 
 * Detects languages, frameworks, databases, and tools from project files.
 * Uses native fs/promises for file operations.
 */

import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { constants } from 'node:fs';
import type { TechStack } from '../index.js';

// ============================================================================
// Dependency Maps
// ============================================================================

/**
 * Frontend framework detection patterns
 * Maps dependency names to framework names
 */
const FRONTEND_FRAMEWORKS: Record<string, string> = {
    'react': 'React',
    'react-dom': 'React',
    'vue': 'Vue',
    'angular': 'Angular',
    '@angular/core': 'Angular',
    '@angular/common': 'Angular',
    'svelte': 'Svelte',
    'solid-js': 'SolidJS',
    'preact': 'Preact',
    'lit': 'Lit',
    '@lit/reactive-element': 'Lit',
    'next': 'Next.js',
    'nuxt': 'Nuxt',
    'gatsby': 'Gatsby',
    'astro': 'Astro',
    'remix': 'Remix',
    '@remix-run/react': 'Remix',
};

/**
 * Backend framework detection patterns
 * Maps dependency names to framework names
 */
const BACKEND_FRAMEWORKS: Record<string, string> = {
    'express': 'Express',
    'fastify': 'Fastify',
    '@nestjs/core': 'NestJS',
    '@nestjs/common': 'NestJS',
    'nestjs': 'NestJS',
    'hono': 'Hono',
    'koa': 'Koa',
    '@koa/router': 'Koa',
    'elysia': 'Elysia',
    'bun': 'Bun',
    'deno': 'Deno',
};

/**
 * Python framework detection patterns
 */
const PYTHON_FRAMEWORKS: Record<string, string> = {
    'django': 'Django',
    'flask': 'Flask',
    'fastapi': 'FastAPI',
    'tornado': 'Tornado',
    'pyramid': 'Pyramid',
    'sanic': 'Sanic',
    'starlette': 'Starlette',
    'aiohttp': 'AIOHTTP',
    'bottle': 'Bottle',
    'cherrypy': 'CherryPy',
};

/**
 * Database detection patterns
 * Maps dependency names to database names
 */
const DATABASES: Record<string, string> = {
    'pg': 'PostgreSQL',
    'postgres': 'PostgreSQL',
    'postgresql': 'PostgreSQL',
    '@neondatabase/serverless': 'PostgreSQL',
    'mongoose': 'MongoDB',
    'mongodb': 'MongoDB',
    'mongodb-client-encryption': 'MongoDB',
    'ioredis': 'Redis',
    'redis': 'Redis',
    '@redis/client': 'Redis',
    'mysql': 'MySQL',
    'mysql2': 'MySQL',
    'mariadb': 'MariaDB',
    'sqlite3': 'SQLite',
    'better-sqlite3': 'SQLite',
    'sql.js': 'SQLite',
    'cassandra-driver': 'Cassandra',
    'couchbase': 'Couchbase',
    'nano': 'CouchDB',
    'elasticsearch': 'Elasticsearch',
    '@elastic/elasticsearch': 'Elasticsearch',
    'prisma': 'Prisma',
    '@prisma/client': 'Prisma',
    'drizzle-orm': 'Drizzle ORM',
    'typeorm': 'TypeORM',
    'sequelize': 'Sequelize',
    'knex': 'Knex',
    'dynamodb': 'DynamoDB',
    '@aws-sdk/client-dynamodb': 'DynamoDB',
    'faunadb': 'Fauna',
    'supabase': 'Supabase',
    '@supabase/supabase-js': 'Supabase',
};

/**
 * Language detection from file extensions and configs
 */
const LANGUAGE_EXTENSIONS: Record<string, string> = {
    '.ts': 'TypeScript',
    '.tsx': 'TypeScript',
    '.js': 'JavaScript',
    '.jsx': 'JavaScript',
    '.mjs': 'JavaScript',
    '.cjs': 'JavaScript',
    '.py': 'Python',
    '.go': 'Go',
    '.rs': 'Rust',
    '.java': 'Java',
    '.kt': 'Kotlin',
    '.rb': 'Ruby',
    '.php': 'PHP',
    '.cs': 'C#',
    '.cpp': 'C++',
    '.c': 'C',
    '.swift': 'Swift',
    '.scala': 'Scala',
    '.clj': 'Clojure',
    '.ex': 'Elixir',
    '.exs': 'Elixir',
    '.erl': 'Erlang',
    '.hs': 'Haskell',
    '.lua': 'Lua',
    '.r': 'R',
    '.dart': 'Dart',
};

// ============================================================================
// File Reading Utilities
// ============================================================================

/**
 * Check if a file exists
 */
async function fileExists(filePath: string): Promise<boolean> {
    try {
        await access(filePath, constants.F_OK);
        return true;
    } catch {
        return false;
    }
}

/**
 * Safely read a JSON file, returning null if it doesn't exist or is invalid
 */
async function readJsonFile<T>(filePath: string): Promise<T | null> {
    try {
        const content = await readFile(filePath, 'utf-8');
        return JSON.parse(content) as T;
    } catch {
        return null;
    }
}

/**
 * Safely read a text file, returning null if it doesn't exist
 */
async function readTextFile(filePath: string): Promise<string | null> {
    try {
        return await readFile(filePath, 'utf-8');
    } catch {
        return null;
    }
}

// ============================================================================
// Package.json Analysis
// ============================================================================

interface PackageJson {
    name?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
    optionalDependencies?: Record<string, string>;
}

/**
 * Extract all dependencies from package.json
 */
function extractDependencies(pkg: PackageJson): string[] {
    const deps: string[] = [];

    if (pkg.dependencies) {
        deps.push(...Object.keys(pkg.dependencies));
    }
    if (pkg.devDependencies) {
        deps.push(...Object.keys(pkg.devDependencies));
    }
    if (pkg.peerDependencies) {
        deps.push(...Object.keys(pkg.peerDependencies));
    }
    if (pkg.optionalDependencies) {
        deps.push(...Object.keys(pkg.optionalDependencies));
    }

    return [...new Set(deps)]; // Remove duplicates
}

/**
 * Detect frameworks from JavaScript/TypeScript dependencies
 */
function detectJSFrameworks(dependencies: string[]): string[] {
    const frameworks: string[] = [];

    for (const dep of dependencies) {
        // Check frontend frameworks
        if (FRONTEND_FRAMEWORKS[dep] && !frameworks.includes(FRONTEND_FRAMEWORKS[dep])) {
            frameworks.push(FRONTEND_FRAMEWORKS[dep]);
        }
        // Check backend frameworks
        if (BACKEND_FRAMEWORKS[dep] && !frameworks.includes(BACKEND_FRAMEWORKS[dep])) {
            frameworks.push(BACKEND_FRAMEWORKS[dep]);
        }
    }

    return frameworks;
}

/**
 * Detect databases from JavaScript/TypeScript dependencies
 */
function detectJSDatabases(dependencies: string[]): string[] {
    const databases: string[] = [];

    for (const dep of dependencies) {
        if (DATABASES[dep] && !databases.includes(DATABASES[dep])) {
            databases.push(DATABASES[dep]);
        }
    }

    return databases;
}

/**
 * Detect language from package.json
 */
function detectJSLanguage(pkg: PackageJson): string[] {
    const languages: string[] = [];
    const deps = extractDependencies(pkg);

    // Check for TypeScript
    if (deps.includes('typescript') || deps.includes('ts-node') || deps.includes('ts-node-dev')) {
        languages.push('TypeScript');
    }

    // If no TypeScript, it's JavaScript
    if (languages.length === 0) {
        languages.push('JavaScript');
    }

    return languages;
}

/**
 * Analyze package.json for tech stack information
 */
async function analyzePackageJson(projectPath: string): Promise<Partial<TechStack>> {
    const packageJsonPath = join(projectPath, 'package.json');
    const pkg = await readJsonFile<PackageJson>(packageJsonPath);

    if (!pkg) {
        return {};
    }

    const dependencies = extractDependencies(pkg);

    return {
        languages: detectJSLanguage(pkg),
        frameworks: detectJSFrameworks(dependencies),
        databases: detectJSDatabases(dependencies),
    };
}

// ============================================================================
// Python Analysis
// ============================================================================

/**
 * Parse requirements.txt for dependencies
 */
function parseRequirementsTxt(content: string): string[] {
    const lines = content.split('\n');
    const deps: string[] = [];

    for (const line of lines) {
        const trimmed = line.trim();
        // Skip empty lines, comments, and special directives
        if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('-')) {
            continue;
        }
        // Extract package name (before version specifier)
        const match = trimmed.match(/^([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
            deps.push(match[1].toLowerCase());
        }
    }

    return deps;
}

/**
 * Parse pyproject.toml for dependencies (basic parsing)
 */
function parsePyprojectToml(content: string): string[] {
    const deps: string[] = [];
    const lines = content.split('\n');
    let inDependencies = false;

    for (const line of lines) {
        const trimmed = line.trim();

        // Detect dependencies section
        if (trimmed.startsWith('dependencies') || trimmed === '[project.dependencies]') {
            inDependencies = true;
            continue;
        }

        // Exit section on new section
        if (trimmed.startsWith('[') && !trimmed.includes('dependencies')) {
            inDependencies = false;
            continue;
        }

        // Parse dependency lines
        if (inDependencies && trimmed.includes('=')) {
            const match = trimmed.match(/^"?([a-zA-Z0-9_-]+)"?\s*[=<>~!]/);
            if (match && match[1]) {
                deps.push(match[1].toLowerCase());
            }
        } else if (inDependencies && trimmed.startsWith('"')) {
            // Handle array-style dependencies
            const match = trimmed.match(/"([a-zA-Z0-9_-]+)[<>=!~]/);
            if (match && match[1]) {
                deps.push(match[1].toLowerCase());
            }
        }
    }

    return deps;
}

/**
 * Detect Python frameworks from dependencies
 */
function detectPythonFrameworks(dependencies: string[]): string[] {
    const frameworks: string[] = [];

    for (const dep of dependencies) {
        const normalized = dep.toLowerCase();
        if (PYTHON_FRAMEWORKS[normalized] && !frameworks.includes(PYTHON_FRAMEWORKS[normalized])) {
            frameworks.push(PYTHON_FRAMEWORKS[normalized]);
        }
    }

    return frameworks;
}

/**
 * Detect Python databases from dependencies
 */
function detectPythonDatabases(dependencies: string[]): string[] {
    const databases: string[] = [];

    const PYTHON_DATABASES: Record<string, string> = {
        'psycopg2': 'PostgreSQL',
        'psycopg2-binary': 'PostgreSQL',
        'psycopg': 'PostgreSQL',
        'pymongo': 'MongoDB',
        'mongoengine': 'MongoDB',
        'redis': 'Redis',
        'aioredis': 'Redis',
        'mysqlclient': 'MySQL',
        'mysql-connector-python': 'MySQL',
        'pymysql': 'MySQL',
        'sqlite3': 'SQLite', // Built-in, but may be listed
        'cassandra-driver': 'Cassandra',
        'elasticsearch': 'Elasticsearch',
        'sqlalchemy': 'SQLAlchemy',
        'django': 'Django ORM', // Django includes ORM
    };

    for (const dep of dependencies) {
        const normalized = dep.toLowerCase();
        if (PYTHON_DATABASES[normalized] && !databases.includes(PYTHON_DATABASES[normalized])) {
            databases.push(PYTHON_DATABASES[normalized]);
        }
    }

    return databases;
}

/**
 * Analyze Python project files
 */
async function analyzePythonProject(projectPath: string): Promise<Partial<TechStack>> {
    const result: Partial<TechStack> = {
        languages: ['Python'],
    };

    // Check requirements.txt
    const requirementsPath = join(projectPath, 'requirements.txt');
    const requirementsContent = await readTextFile(requirementsPath);

    // Check pyproject.toml
    const pyprojectPath = join(projectPath, 'pyproject.toml');
    const pyprojectContent = await readTextFile(pyprojectPath);

    const dependencies: string[] = [];

    if (requirementsContent) {
        dependencies.push(...parseRequirementsTxt(requirementsContent));
    }

    if (pyprojectContent) {
        dependencies.push(...parsePyprojectToml(pyprojectContent));
    }

    if (dependencies.length > 0) {
        result.frameworks = detectPythonFrameworks(dependencies);
        result.databases = detectPythonDatabases(dependencies);
    }

    return result;
}

// ============================================================================
// Go Analysis
// ============================================================================

/**
 * Parse go.mod for dependencies
 */
function parseGoMod(content: string): { module: string | null; dependencies: string[] } {
    const lines = content.split('\n');
    const dependencies: string[] = [];
    let module: string | null = null;
    let inRequire = false;

    for (const line of lines) {
        const trimmed = line.trim();

        // Extract module name
        if (trimmed.startsWith('module ')) {
            module = trimmed.substring(7).trim();
            continue;
        }

        // Handle require block
        if (trimmed === 'require (') {
            inRequire = true;
            continue;
        }

        if (trimmed === ')') {
            inRequire = false;
            continue;
        }

        // Extract dependency
        if (inRequire || trimmed.startsWith('require ')) {
            const depLine = inRequire ? trimmed : trimmed.substring(8).trim();
            const match = depLine.match(/^([^\s]+)/);
            if (match && match[1] && !match[1].startsWith('//')) {
                dependencies.push(match[1]);
            }
        }
    }

    return { module, dependencies };
}

/**
 * Detect Go frameworks from dependencies
 */
function detectGoFrameworks(dependencies: string[]): string[] {
    const frameworks: string[] = [];

    const GO_FRAMEWORKS: Record<string, string> = {
        'github.com/gin-gonic/gin': 'Gin',
        'github.com/gofiber/fiber': 'Fiber',
        'github.com/labstack/echo': 'Echo',
        'github.com/gorilla/mux': 'Gorilla Mux',
        'github.com/go-chi/chi': 'Chi',
        'github.com/gofr-dev/gofr': 'Gofr',
        'github.com/encoredev/encore': 'Encore',
        'github.com/go-kratos/kratos': 'Kratos',
        'github.com/micro/go-micro': 'Go Micro',
        'github.com/beego/beego': 'Beego',
        'github.com/revel/revel': 'Revel',
        'github.com/goadesign/goa': 'Goa',
        'github.com/uber-go/fx': 'Uber Fx',
        'github.com/99-Designs/gqlgen': 'gqlgen',
        'github.com/graphql-go/graphql': 'graphql-go',
    };

    for (const dep of dependencies) {
        if (GO_FRAMEWORKS[dep] && !frameworks.includes(GO_FRAMEWORKS[dep])) {
            frameworks.push(GO_FRAMEWORKS[dep]);
        }
    }

    return frameworks;
}

/**
 * Detect Go databases from dependencies
 */
function detectGoDatabases(dependencies: string[]): string[] {
    const databases: string[] = [];

    const GO_DATABASES: Record<string, string> = {
        'github.com/lib/pq': 'PostgreSQL',
        'github.com/jackc/pgx': 'PostgreSQL',
        'github.com/jmoiron/sqlx': 'SQL (Generic)',
        'github.com/go-sql-driver/mysql': 'MySQL',
        'github.com/mattn/go-sqlite3': 'SQLite',
        'github.com/go-redis/redis': 'Redis',
        'github.com/redis/go-redis': 'Redis',
        'go.mongodb.org/mongo-driver': 'MongoDB',
        'github.com/gocql/gocql': 'Cassandra',
        'github.com/elastic/go-elasticsearch': 'Elasticsearch',
        'github.com/jinzhu/gorm': 'GORM',
        'gorm.io/gorm': 'GORM',
        'entgo.io/ent': 'Ent',
        'github.com/uptrace/bun': 'Bun',
    };

    for (const dep of dependencies) {
        if (GO_DATABASES[dep] && !databases.includes(GO_DATABASES[dep])) {
            databases.push(GO_DATABASES[dep]);
        }
    }

    return databases;
}

/**
 * Analyze Go project
 */
async function analyzeGoProject(projectPath: string): Promise<Partial<TechStack>> {
    const goModPath = join(projectPath, 'go.mod');
    const content = await readTextFile(goModPath);

    if (!content) {
        return { languages: ['Go'] };
    }

    const { dependencies } = parseGoMod(content);

    return {
        languages: ['Go'],
        frameworks: detectGoFrameworks(dependencies),
        databases: detectGoDatabases(dependencies),
    };
}

// ============================================================================
// Tool Detection
// ============================================================================

/**
 * Detect tools from project files
 */
async function detectTools(projectPath: string): Promise<string[]> {
    const tools: string[] = [];

    // Check for Docker
    const dockerfilePath = join(projectPath, 'Dockerfile');
    const dockerComposePath = join(projectPath, 'docker-compose.yml');
    const dockerComposeAltPath = join(projectPath, 'docker-compose.yaml');

    if (await fileExists(dockerfilePath) ||
        await fileExists(dockerComposePath) ||
        await fileExists(dockerComposeAltPath)) {
        tools.push('Docker');
    }

    // Check for Kubernetes
    const k8sDir = join(projectPath, 'k8s');
    const kubernetesDir = join(projectPath, 'kubernetes');
    const chartsDir = join(projectPath, 'charts');

    if (await fileExists(k8sDir) ||
        await fileExists(kubernetesDir) ||
        await fileExists(chartsDir)) {
        tools.push('Kubernetes');
    }

    // Check for CI/CD tools
    const githubActionsDir = join(projectPath, '.github', 'workflows');
    const gitlabCiPath = join(projectPath, '.gitlab-ci.yml');
    const jenkinsfilePath = join(projectPath, 'Jenkinsfile');
    const circleCiPath = join(projectPath, '.circleci');

    if (await fileExists(githubActionsDir)) {
        tools.push('GitHub Actions');
    }
    if (await fileExists(gitlabCiPath)) {
        tools.push('GitLab CI');
    }
    if (await fileExists(jenkinsfilePath)) {
        tools.push('Jenkins');
    }
    if (await fileExists(circleCiPath)) {
        tools.push('CircleCI');
    }

    // Check for testing tools
    const jestConfigPath = join(projectPath, 'jest.config.js');
    const jestConfigTsPath = join(projectPath, 'jest.config.ts');
    const vitestConfigPath = join(projectPath, 'vitest.config.ts');
    const playwrightConfigPath = join(projectPath, 'playwright.config.ts');
    const cypressDir = join(projectPath, 'cypress');

    if (await fileExists(jestConfigPath) || await fileExists(jestConfigTsPath)) {
        tools.push('Jest');
    }
    if (await fileExists(vitestConfigPath)) {
        tools.push('Vitest');
    }
    if (await fileExists(playwrightConfigPath)) {
        tools.push('Playwright');
    }
    if (await fileExists(cypressDir)) {
        tools.push('Cypress');
    }

    // Check for monorepo tools
    const turboPath = join(projectPath, 'turbo.json');
    const nxPath = join(projectPath, 'nx.json');
    const lernaPath = join(projectPath, 'lerna.json');

    if (await fileExists(turboPath)) {
        tools.push('Turborepo');
    }
    if (await fileExists(nxPath)) {
        tools.push('Nx');
    }
    if (await fileExists(lernaPath)) {
        tools.push('Lerna');
    }

    return tools;
}

// ============================================================================
// Main Detection Function
// ============================================================================

/**
 * Detect tech stack from a project
 * 
 * Analyzes package.json, requirements.txt, pyproject.toml, and go.mod
 * to determine the project's technology stack.
 */
export async function detectTechStack(projectPath: string): Promise<TechStack> {
    const result: TechStack = {
        languages: [],
        frameworks: [],
        databases: [],
        tools: [],
    };

    // Check for JavaScript/TypeScript project
    const packageJsonPath = join(projectPath, 'package.json');
    if (await fileExists(packageJsonPath)) {
        const jsAnalysis = await analyzePackageJson(projectPath);
        if (jsAnalysis.languages) {
            result.languages.push(...jsAnalysis.languages);
        }
        if (jsAnalysis.frameworks) {
            result.frameworks.push(...jsAnalysis.frameworks);
        }
        if (jsAnalysis.databases) {
            result.databases.push(...jsAnalysis.databases);
        }
    }

    // Check for Python project
    const requirementsPath = join(projectPath, 'requirements.txt');
    const pyprojectPath = join(projectPath, 'pyproject.toml');
    const setupPyPath = join(projectPath, 'setup.py');

    if (await fileExists(requirementsPath) ||
        await fileExists(pyprojectPath) ||
        await fileExists(setupPyPath)) {
        const pyAnalysis = await analyzePythonProject(projectPath);
        if (pyAnalysis.languages && !result.languages.includes('Python')) {
            result.languages.push(...pyAnalysis.languages);
        }
        if (pyAnalysis.frameworks) {
            result.frameworks.push(...pyAnalysis.frameworks);
        }
        if (pyAnalysis.databases) {
            result.databases.push(...pyAnalysis.databases);
        }
    }

    // Check for Go project
    const goModPath = join(projectPath, 'go.mod');
    if (await fileExists(goModPath)) {
        const goAnalysis = await analyzeGoProject(projectPath);
        if (goAnalysis.languages && !result.languages.includes('Go')) {
            result.languages.push(...goAnalysis.languages);
        }
        if (goAnalysis.frameworks) {
            result.frameworks.push(...goAnalysis.frameworks);
        }
        if (goAnalysis.databases) {
            result.databases.push(...goAnalysis.databases);
        }
    }

    // Detect tools
    result.tools = await detectTools(projectPath);

    // Deduplicate arrays
    result.languages = [...new Set(result.languages)];
    result.frameworks = [...new Set(result.frameworks)];
    result.databases = [...new Set(result.databases)];
    result.tools = [...new Set(result.tools)];

    return result;
}