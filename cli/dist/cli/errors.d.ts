/**
 * CLI Error Handling
 *
 * Custom error class with exit codes and error formatting.
 * Provides structured error handling for the CLI application.
 */
/**
 * Exit codes for CLI application
 */
export declare enum ExitCode {
    Success = 0,
    GeneralError = 1,
    InvalidArgs = 2,
    ConfigError = 3,
    FileNotFoundError = 4,
    PermissionError = 5,
    NetworkError = 6,
    AIProviderError = 7,
    TransformError = 8,
    WriteError = 9
}
/**
 * Error context information for debugging
 */
export interface ErrorContext {
    /** The argument or option that caused the error */
    arg?: string | undefined;
    /** The value that was invalid */
    value?: string | undefined;
    /** Additional context message */
    hint?: string | undefined;
    /** Original error if wrapping another error */
    cause?: Error | undefined;
}
/**
 * Custom CLI Error class with exit codes and context
 *
 * @example
 * ```typescript
 * throw new CLIError('Invalid tool specified', ExitCode.InvalidArgs, {
 *   arg: '--tools',
 *   value: 'invalid-tool',
 *   hint: 'Valid tools: cursor, kilocode, claude-code, openclaw, antigravity'
 * });
 * ```
 */
export declare class CLIError extends Error {
    /** Exit code for process termination */
    readonly exitCode: ExitCode;
    /** Additional error context */
    readonly context: ErrorContext | undefined;
    constructor(message: string, exitCode?: ExitCode, context?: ErrorContext);
}
/**
 * Format an error for display to the user
 *
 * @param error - The error to format
 * @returns Formatted error string
 */
export declare function formatError(error: unknown): string;
/**
 * Handle an error and return the appropriate exit code
 * Logs the error to stderr and returns the exit code.
 *
 * @param error - The error to handle
 * @returns Exit code for the process
 */
export declare function handleError(error: unknown): ExitCode;
/**
 * Wrap an async function with global error handling
 *
 * @param fn - Async function to wrap
 * @returns Wrapped function that handles errors
 *
 * @example
 * ```typescript
 * const main = withErrorHandling(async () => {
 *   // CLI logic here
 *   return ExitCode.Success;
 * });
 *
 * main().then(process.exit);
 * ```
 */
export declare function withErrorHandling<T extends unknown[], R extends ExitCode>(fn: (...args: T) => Promise<R>): (...args: T) => Promise<R>;
/**
 * Create a CLI error for invalid arguments
 */
export declare function invalidArgError(message: string, arg: string, value?: string, hint?: string): CLIError;
/**
 * Create a CLI error for file not found
 */
export declare function fileNotFoundError(filePath: string, hint?: string): CLIError;
/**
 * Create a CLI error for permission denied
 */
export declare function permissionError(path: string, hint?: string): CLIError;
/**
 * Create a CLI error for configuration issues
 */
export declare function configError(message: string, hint?: string): CLIError;
/**
 * Create a CLI error for AI provider issues
 */
export declare function aiProviderError(message: string, provider: string, cause?: Error): CLIError;
//# sourceMappingURL=errors.d.ts.map