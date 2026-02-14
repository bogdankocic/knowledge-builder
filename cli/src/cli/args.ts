/**
 * CLI Argument Parser
 * 
 * Native argument parsing using process.argv directly.
 * No CLI frameworks - zero runtime bloat.
 */

import { CLIOptions, Tool, AIProviderName, isTool, isAIProviderName } from '../core/index.js';
import { CLIError, ExitCode, invalidArgError } from './errors.js';
import { showHelp, showVersion, showUsageHint } from './help.js';

/**
 * All valid tools for reference
 */
const ALL_TOOLS: Tool[] = ['cursor', 'kilocode', 'claude-code', 'openclaw', 'antigravity'];

/**
 * Parsed argument state
 */
interface ParsedArgs {
    project: string | null;
    tools: Tool[] | null;
    skills: string[] | null;
    context: string | null;
    interactive: boolean;
    dryRun: boolean;
    update: boolean;
    config: string | null;
    provider: AIProviderName;
    stream: boolean;
    showHelp: boolean;
    showVersion: boolean;
}

/**
 * Initialize default parsed arguments
 */
function createDefaultArgs(): ParsedArgs {
    return {
        project: null,
        tools: null,
        skills: null,
        context: null,
        interactive: false,
        dryRun: false,
        update: false,
        config: null,
        provider: 'openai',
        stream: false,
        showHelp: false,
        showVersion: false,
    };
}

/**
 * Parse a comma-separated string into an array
 */
function parseCommaSeparated(value: string): string[] {
    return value.split(',').map(s => s.trim()).filter(s => s.length > 0);
}

/**
 * Parse a boolean string value
 * Accepts: 'true', '1', 'yes', 'on' (case-insensitive) as true
 * Everything else is false
 */
function parseBoolean(value: string): boolean {
    const normalized = value.toLowerCase().trim();
    return normalized === 'true' || normalized === '1' || normalized === 'yes' || normalized === 'on';
}

/**
 * Parse a value that may be attached with '=' or as next argument
 * 
 * @param args - Full argument array
 * @param currentIndex - Current index in the array
 * @param flag - The flag being processed (for error messages)
 * @returns Tuple of [value, nextIndex]
 */
function parseValue(
    args: string[],
    currentIndex: number,
    flag: string
): [string, number] {
    const current = args[currentIndex];

    // This should never happen if called correctly
    if (current === undefined) {
        throw invalidArgError(
            `Missing argument at index ${currentIndex}`,
            flag,
            undefined,
            `Usage: ${flag} <value>`
        );
    }

    // Check if value is attached with '='
    const equalIndex = current.indexOf('=');
    if (equalIndex !== -1) {
        return [current.slice(equalIndex + 1), currentIndex + 1];
    }

    // Value is next argument
    const nextIndex = currentIndex + 1;
    if (nextIndex >= args.length) {
        throw invalidArgError(
            `Option ${flag} requires a value`,
            flag,
            undefined,
            `Usage: ${flag} <value>`
        );
    }

    const nextArg = args[nextIndex];
    if (nextArg === undefined || nextArg.startsWith('-')) {
        throw invalidArgError(
            `Option ${flag} requires a value`,
            flag,
            undefined,
            `Usage: ${flag} <value>`
        );
    }

    return [nextArg, nextIndex + 1];
}

/**
 * Parse tool names from comma-separated string
 * Validates each tool name against known tools
 */
function parseTools(value: string, flag: string): Tool[] {
    const toolNames = parseCommaSeparated(value);
    const tools: Tool[] = [];
    const invalid: string[] = [];

    for (const name of toolNames) {
        if (isTool(name)) {
            tools.push(name);
        } else {
            invalid.push(name);
        }
    }

    if (invalid.length > 0) {
        throw invalidArgError(
            `Invalid tool(s): ${invalid.join(', ')}`,
            flag,
            value,
            `Valid tools: ${ALL_TOOLS.join(', ')}`
        );
    }

    return tools;
}

/**
 * Parse AI provider name
 */
function parseProvider(value: string, flag: string): AIProviderName {
    if (!isAIProviderName(value)) {
        throw invalidArgError(
            `Invalid AI provider: ${value}`,
            flag,
            value,
            'Valid providers: openai, claude, gemini'
        );
    }
    return value;
}

/**
 * Parse process.argv into structured arguments
 * 
 * @param argv - The argument array (typically process.argv.slice(2))
 * @returns Parsed arguments state
 */
export function parseArgs(argv: string[]): ParsedArgs {
    const args = createDefaultArgs();
    let i = 0;

    while (i < argv.length) {
        const arg = argv[i];

        // Skip undefined entries (shouldn't happen but TypeScript safety)
        if (arg === undefined) {
            i++;
            continue;
        }

        // Handle --help, -h
        if (arg === '--help' || arg === '-h') {
            args.showHelp = true;
            i++;
            continue;
        }

        // Handle --version, -v
        if (arg === '--version' || arg === '-v') {
            args.showVersion = true;
            i++;
            continue;
        }

        // Handle --project, -p
        if (arg === '--project' || arg === '-p' || arg.startsWith('--project=')) {
            const [value, nextI] = parseValue(argv, i, '--project');
            args.project = value;
            i = nextI;
            continue;
        }

        // Handle --tools, -t
        if (arg === '--tools' || arg === '-t' || arg.startsWith('--tools=')) {
            const [value, nextI] = parseValue(argv, i, '--tools');
            args.tools = parseTools(value, '--tools');
            i = nextI;
            continue;
        }

        // Handle --skills, -s
        if (arg === '--skills' || arg === '-s' || arg.startsWith('--skills=')) {
            const [value, nextI] = parseValue(argv, i, '--skills');
            args.skills = parseCommaSeparated(value);
            i = nextI;
            continue;
        }

        // Handle --context, -c
        if (arg === '--context' || arg === '-c' || arg.startsWith('--context=')) {
            const [value, nextI] = parseValue(argv, i, '--context');
            args.context = value;
            i = nextI;
            continue;
        }

        // Handle --interactive, -i
        if (arg === '--interactive' || arg === '-i') {
            args.interactive = true;
            i++;
            continue;
        }

        // Handle --dry-run
        if (arg === '--dry-run') {
            args.dryRun = true;
            i++;
            continue;
        }

        // Handle --update, -u
        if (arg === '--update' || arg === '-u') {
            args.update = true;
            i++;
            continue;
        }

        // Handle --config
        if (arg === '--config' || arg.startsWith('--config=')) {
            const [value, nextI] = parseValue(argv, i, '--config');
            args.config = value;
            i = nextI;
            continue;
        }

        // Handle --provider
        if (arg === '--provider' || arg.startsWith('--provider=')) {
            const [value, nextI] = parseValue(argv, i, '--provider');
            args.provider = parseProvider(value, '--provider');
            i = nextI;
            continue;
        }

        // Handle --stream
        if (arg === '--stream' || arg.startsWith('--stream=')) {
            const [value, nextI] = parseValue(argv, i, '--stream');
            args.stream = parseBoolean(value);
            i = nextI;
            continue;
        }

        // Unknown argument
        if (arg.startsWith('-')) {
            throw invalidArgError(
                `Unknown option: ${arg}`,
                arg,
                undefined,
                'Run "knowledge-builder --help" for available options'
            );
        }

        // Positional argument - treat as project path
        if (!args.project) {
            args.project = arg;
        } else {
            throw invalidArgError(
                `Unexpected argument: ${arg}`,
                arg,
                undefined,
                'Project path already specified'
            );
        }

        i++;
    }

    return args;
}

/**
 * Result of argument parsing including help/version handling
 */
export interface ParseResult {
    /** Parsed CLI options (null if help/version was requested) */
    options: CLIOptions | null;
    /** Whether to show help */
    showHelp: boolean;
    /** Whether to show version */
    showVersion: boolean;
}

/**
 * Parse command line arguments and return CLI options
 * Handles help and version flags automatically
 * 
 * @param argv - The argument array (typically process.argv)
 * @returns Parse result with options or help/version flags
 */
export function parseCLIArgs(argv: string[]): ParseResult {
    // Slice off 'node' and script path
    const args = argv.slice(2);

    // Parse arguments
    const parsed = parseArgs(args);

    // Handle help flag
    if (parsed.showHelp) {
        return {
            options: null,
            showHelp: true,
            showVersion: false,
        };
    }

    // Handle version flag
    if (parsed.showVersion) {
        return {
            options: null,
            showHelp: false,
            showVersion: true,
        };
    }

    // Build CLI options with defaults
    const options: CLIOptions = {
        project: parsed.project || process.cwd(),
        tools: parsed.tools || [...ALL_TOOLS],
        skills: parsed.skills || [], // Empty array means "all skills"
        context: parsed.context,
        interactive: parsed.interactive,
        dryRun: parsed.dryRun,
        update: parsed.update,
        config: parsed.config,
        provider: parsed.provider,
        stream: parsed.stream,
    };

    return {
        options,
        showHelp: false,
        showVersion: false,
    };
}

/**
 * Validate CLI options and throw on errors
 * 
 * @param options - CLI options to validate
 * @throws CLIError if validation fails
 */
export function validateOptions(options: CLIOptions): void {
    // Project path validation
    if (options.project.length === 0) {
        throw new CLIError(
            'Project path cannot be empty',
            ExitCode.InvalidArgs,
            { arg: '--project' }
        );
    }

    // Tools validation
    if (options.tools.length === 0) {
        throw new CLIError(
            'At least one tool must be specified',
            ExitCode.InvalidArgs,
            { arg: '--tools', hint: 'Valid tools: cursor, kilocode, claude-code, openclaw, antigravity' }
        );
    }

    // Interactive mode with dry-run warning
    if (options.interactive && options.dryRun) {
        console.warn('Warning: --interactive with --dry-run will show prompts but not write files');
    }
}

/**
 * Get the raw argument array for testing
 */
export function getArgv(): string[] {
    return process.argv;
}
