/**
 * CLI Help Display
 * 
 * Provides usage information, option descriptions, and examples
 * for the Knowledge Builder CLI.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

/**
 * Get the CLI version from package.json
 */
export function getVersion(): string {
    try {
        // Get the directory of this module
        const currentDir = dirname(fileURLToPath(import.meta.url));
        // Navigate to package.json location (4 levels up from help.ts)
        const packageJsonPath = join(currentDir, '..', '..', '..', 'package.json');
        const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
        return packageJson.version || '0.0.0';
    } catch {
        return '0.0.0';
    }
}

/**
 * CLI option definition for help display
 */
interface HelpOption {
    /** Long form flag (e.g., '--project') */
    long: string;
    /** Short form flag (e.g., '-p'), optional */
    short?: string;
    /** Argument placeholder (e.g., '<path>') */
    arg?: string;
    /** Description of the option */
    description: string;
    /** Default value if applicable */
    default?: string;
}

/**
 * All available CLI options with their help information
 */
const OPTIONS: HelpOption[] = [
    {
        long: '--project',
        short: '-p',
        arg: '<path>',
        description: 'Target project directory to analyze',
        default: 'current directory',
    },
    {
        long: '--tools',
        short: '-t',
        arg: '<tools>',
        description: 'Target AI tools (comma-separated)',
        default: 'all tools',
    },
    {
        long: '--skills',
        short: '-s',
        arg: '<skills>',
        description: 'Specific skills to generate (comma-separated)',
        default: 'all skills',
    },
    {
        long: '--context',
        short: '-c',
        arg: '<text>',
        description: 'Additional context for AI transformation',
    },
    {
        long: '--interactive',
        short: '-i',
        description: 'Enable interactive mode with prompts',
    },
    {
        long: '--dry-run',
        description: 'Preview changes without writing files',
    },
    {
        long: '--update',
        short: '-u',
        description: 'Update existing skills instead of creating new ones',
    },
    {
        long: '--config',
        arg: '<path>',
        description: 'Path to configuration file',
    },
    {
        long: '--provider',
        arg: '<provider>',
        description: 'AI provider to use (openai, claude, gemini)',
        default: 'openai',
    },
    {
        long: '--stream',
        arg: '<true|false>',
        description: 'Enable streaming output from AI provider',
        default: 'false',
    },
    {
        long: '--help',
        short: '-h',
        description: 'Show this help message',
    },
    {
        long: '--version',
        short: '-v',
        description: 'Show CLI version',
    },
];

/**
 * Format a single option for display
 */
function formatOption(option: HelpOption): string {
    const parts: string[] = ['  '];

    // Add short flag if present
    if (option.short) {
        parts.push(option.short);
        if (option.arg) {
            parts.push(option.arg);
        }
        parts.push(', ');
    } else {
        parts.push('      ');
    }

    // Add long flag
    parts.push(option.long);
    if (option.arg) {
        parts.push(' ');
        parts.push(option.arg);
    }

    // Pad to align descriptions (calculate padding)
    const flagPart = parts.join('');
    const padding = ' '.repeat(Math.max(2, 24 - flagPart.length));
    parts.push(padding);

    // Add description
    parts.push(option.description);

    // Add default value if present
    if (option.default) {
        parts.push(` (default: ${option.default})`);
    }

    return parts.join('');
}

/**
 * Display help information to stdout
 */
export function showHelp(): void {
    const lines: string[] = [];

    // Header
    lines.push('Knowledge Builder CLI');
    lines.push('');
    lines.push('Transform generic skills into project-specific configurations for AI coding assistants.');
    lines.push('');

    // Usage
    lines.push('USAGE');
    lines.push('  knowledge-builder [options]');
    lines.push('');

    // Options
    lines.push('OPTIONS');
    for (const option of OPTIONS) {
        lines.push(formatOption(option));
    }
    lines.push('');

    // Examples
    lines.push('EXAMPLES');
    lines.push('  # Generate skills for current project');
    lines.push('  knowledge-builder');
    lines.push('');
    lines.push('  # Target specific project and tools');
    lines.push('  knowledge-builder --project ./my-project --tools cursor,kilocode');
    lines.push('');
    lines.push('  # Interactive mode');
    lines.push('  knowledge-builder --interactive');
    lines.push('');
    lines.push('  # Generate specific skills');
    lines.push('  knowledge-builder --skills testing,code-review');
    lines.push('');
    lines.push('  # Provide additional context');
    lines.push('  knowledge-builder --context "We use event-sourcing architecture"');
    lines.push('');
    lines.push('  # Preview changes without writing');
    lines.push('  knowledge-builder --dry-run');
    lines.push('');
    lines.push('  # Use Claude as AI provider');
    lines.push('  knowledge-builder --provider=claude');
    lines.push('');
    lines.push('  # Enable streaming output');
    lines.push('  knowledge-builder --stream=true');
    lines.push('');

    // Supported tools
    lines.push('SUPPORTED TOOLS');
    lines.push('  cursor       - Cursor AI (https://cursor.sh)');
    lines.push('  kilocode     - Kilocode (https://kilocode.ai)');
    lines.push('  claude-code  - Claude Code (https://claude.ai)');
    lines.push('  openclaw     - OpenClaw');
    lines.push('  antigravity  - Antigravity');
    lines.push('');

    // AI Providers
    lines.push('AI PROVIDERS');
    lines.push('  openai  - OpenAI GPT models (default)');
    lines.push('  claude  - Anthropic Claude models');
    lines.push('  gemini  - Google Gemini models');
    lines.push('');

    // Footer
    lines.push('For more information, visit: https://github.com/example/knowledge-builder');

    console.log(lines.join('\n'));
}

/**
 * Display version information to stdout
 */
export function showVersion(): void {
    console.log(`knowledge-builder v${getVersion()}`);
}

/**
 * Display a brief usage hint (for errors)
 */
export function showUsageHint(): void {
    console.log('Usage: knowledge-builder [options]');
    console.log('Run "knowledge-builder --help" for more information.');
}
