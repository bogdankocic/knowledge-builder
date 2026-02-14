#!/usr/bin/env node
/**
 * Knowledge Builder CLI - Main Entry Point
 * 
 * Transforms generic skills into project-specific configurations
 * for multiple AI coding assistants.
 * 
 * @packageDocumentation
 */

import { parseCLIArgs, validateOptions, showHelp, showVersion, handleError, ExitCode } from './cli/index.js';
import type { CLIOptions } from './core/index.js';

/**
 * Main CLI entry point
 * 
 * Parses arguments, validates options, and executes the appropriate action.
 * Returns exit code for process termination.
 * 
 * @param argv - Command line arguments (typically process.argv)
 * @returns Exit code (0 for success, non-zero for errors)
 */
export async function main(argv: string[] = process.argv): Promise<ExitCode> {
    // Parse command line arguments
    const result = parseCLIArgs(argv);

    // Handle --help flag
    if (result.showHelp) {
        showHelp();
        return ExitCode.Success;
    }

    // Handle --version flag
    if (result.showVersion) {
        showVersion();
        return ExitCode.Success;
    }

    // Get parsed options
    const options: CLIOptions | null = result.options;

    // This shouldn't happen, but TypeScript safety
    if (!options) {
        console.error('Error: Failed to parse options');
        return ExitCode.GeneralError;
    }

    // Validate options
    validateOptions(options);

    // TODO: Implement the actual CLI logic in future phases
    // For now, just display what would be done
    console.log('Knowledge Builder CLI');
    console.log('');
    console.log('Configuration:');
    console.log(`  Project: ${options.project}`);
    console.log(`  Tools: ${options.tools.join(', ')}`);
    console.log(`  Skills: ${options.skills.length > 0 ? options.skills.join(', ') : 'all'}`);
    console.log(`  Provider: ${options.provider}`);
    console.log(`  Stream: ${options.stream}`);
    console.log(`  Interactive: ${options.interactive}`);
    console.log(`  Dry Run: ${options.dryRun}`);
    console.log(`  Update: ${options.update}`);
    if (options.context) {
        console.log(`  Context: ${options.context}`);
    }
    if (options.config) {
        console.log(`  Config: ${options.config}`);
    }
    console.log('');
    console.log('Note: Full implementation coming in Phase 2');

    return ExitCode.Success;
}

/**
 * Run the CLI application
 * 
 * Wraps the main function with global error handling and
 * terminates the process with the appropriate exit code.
 */
async function run(): Promise<never> {
    try {
        const exitCode = await main();
        process.exit(exitCode);
    } catch (error) {
        const exitCode = handleError(error);
        process.exit(exitCode);
    }
}

// Run the CLI if this is the main module
run();
