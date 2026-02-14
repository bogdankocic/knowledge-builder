/**
 * Generate Command Handler
 *
 * Main command handler that orchestrates the full workflow:
 * 1. Parse options
 * 2. Analyze project
 * 3. Load skills
 * 4. Transform skills
 * 5. Write output
 * 6. Generate summary
 */
import type { CLIOptions, Tool, ProjectAnalysis } from '../../core/index.js';
import { ExecutionResult } from '../../utils/summary.js';
import { ExitCode } from '../errors.js';
/**
 * Options for the generate command
 */
export interface GenerateOptions {
    /** CLI options from argument parser */
    cliOptions: CLIOptions;
    /** Path to master skills directory */
    masterPath: string;
    /** Callback for interactive mode */
    onInteractivePrompt?: (availableSkills: string[]) => Promise<string[]>;
}
/**
 * Result of the generate command
 */
export interface GenerateResult {
    /** Exit code */
    exitCode: ExitCode;
    /** Execution results for summary */
    results: ExecutionResult[];
    /** Project analysis */
    analysis: ProjectAnalysis | null;
}
/**
 * Main generate command handler
 *
 * Orchestrates the full workflow for generating tool-specific skills.
 *
 * @param options - Generate command options
 * @returns Generate result with exit code and execution results
 *
 * @example
 * ```typescript
 * const result = await generateCommand({
 *   cliOptions: {
 *     project: '/path/to/project',
 *     tools: ['cursor', 'kilocode'],
 *     skills: [],
 *     // ... other options
 *   },
 *   masterPath: '/path/to/master'
 * });
 *
 * process.exit(result.exitCode);
 * ```
 */
export declare function generateCommand(options: GenerateOptions): Promise<GenerateResult>;
/**
 * Run the generate command with error handling
 *
 * @param options - Generate command options
 * @returns Exit code for process
 */
export declare function runGenerate(options: GenerateOptions): Promise<ExitCode>;
/**
 * Preview what would be generated without actually doing it
 *
 * @param options - Generate command options
 * @returns Preview information
 */
export declare function previewGenerate(options: GenerateOptions): Promise<{
    skills: string[];
    tools: Tool[];
    project: ProjectAnalysis | null;
}>;
//# sourceMappingURL=generate.d.ts.map