/**
 * CLI Module Barrel Export
 *
 * Exports all CLI-related functionality including argument parsing,
 * error handling, and help display.
 */
// Argument parsing
export { parseArgs, parseCLIArgs, validateOptions, getArgv, } from './args.js';
// Error handling
export { CLIError, ExitCode, formatError, handleError, withErrorHandling, invalidArgError, fileNotFoundError, permissionError, configError, aiProviderError, } from './errors.js';
// Help display
export { showHelp, showVersion, showUsageHint, getVersion, } from './help.js';
//# sourceMappingURL=index.js.map