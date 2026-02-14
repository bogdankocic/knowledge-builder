/**
 * CLI Argument Parser
 *
 * Native argument parsing using process.argv directly.
 * No CLI frameworks - zero runtime bloat.
 */
import { CLIOptions, Tool, AIProviderName } from '../core/index.js';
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
 * Parse process.argv into structured arguments
 *
 * @param argv - The argument array (typically process.argv.slice(2))
 * @returns Parsed arguments state
 */
export declare function parseArgs(argv: string[]): ParsedArgs;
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
export declare function parseCLIArgs(argv: string[]): ParseResult;
/**
 * Validate CLI options and throw on errors
 *
 * @param options - CLI options to validate
 * @throws CLIError if validation fails
 */
export declare function validateOptions(options: CLIOptions): void;
/**
 * Get the raw argument array for testing
 */
export declare function getArgv(): string[];
export {};
//# sourceMappingURL=args.d.ts.map