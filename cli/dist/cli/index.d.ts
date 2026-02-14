/**
 * CLI Module Barrel Export
 *
 * Exports all CLI-related functionality including argument parsing,
 * error handling, and help display.
 */
export { parseArgs, parseCLIArgs, validateOptions, getArgv, type ParseResult, } from './args.js';
export { CLIError, ExitCode, formatError, handleError, withErrorHandling, invalidArgError, fileNotFoundError, permissionError, configError, aiProviderError, type ErrorContext, } from './errors.js';
export { showHelp, showVersion, showUsageHint, getVersion, } from './help.js';
//# sourceMappingURL=index.d.ts.map