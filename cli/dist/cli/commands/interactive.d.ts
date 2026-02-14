/**
 * Interactive Mode Handler
 *
 * Handles the --interactive flag using native readline for prompts.
 * No external prompt libraries (inquirer, prompts, etc.)
 */
import type { CLIOptions, Tool, AIProviderName } from '../../core/index.js';
/**
 * User selections from interactive prompts
 */
export interface InteractiveSelections {
    /** Selected skills to generate */
    skills: string[];
    /** Selected tools to target */
    tools: Tool[];
    /** Selected AI provider */
    provider: AIProviderName;
    /** Additional context provided by user */
    context: string | null;
    /** Whether to use dry-run mode */
    dryRun: boolean;
    /** Whether to update existing files */
    update: boolean;
}
/**
 * Run interactive mode to collect user selections
 *
 * @param cliOptions - Initial CLI options
 * @param masterPath - Path to master skills directory
 * @returns Interactive selections
 */
export declare function runInteractive(cliOptions: CLIOptions, masterPath: string): Promise<InteractiveSelections>;
/**
 * Merge interactive selections with CLI options
 *
 * @param cliOptions - Original CLI options
 * @param selections - Interactive selections
 * @returns Merged CLI options
 */
export declare function mergeSelections(cliOptions: CLIOptions, selections: InteractiveSelections): CLIOptions;
/**
 * Check if interactive mode should be used
 *
 * @param cliOptions - CLI options
 * @returns True if interactive mode should be used
 */
export declare function shouldUseInteractive(cliOptions: CLIOptions): boolean;
/**
 * Run interactive mode and return merged options
 *
 * @param cliOptions - Original CLI options
 * @param masterPath - Path to master skills directory
 * @returns Merged CLI options with user selections
 */
export declare function interactiveMode(cliOptions: CLIOptions, masterPath: string): Promise<CLIOptions>;
//# sourceMappingURL=interactive.d.ts.map