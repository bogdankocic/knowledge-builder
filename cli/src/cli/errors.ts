/**
 * CLI Error Handling
 * 
 * Custom error class with exit codes and error formatting.
 * Provides structured error handling for the CLI application.
 */

/**
 * Exit codes for CLI application
 */
export enum ExitCode {
    Success = 0,
    GeneralError = 1,
    InvalidArgs = 2,
    ConfigError = 3,
    FileNotFoundError = 4,
    PermissionError = 5,
    NetworkError = 6,
    AIProviderError = 7,
    TransformError = 8,
    WriteError = 9,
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
export class CLIError extends Error {
    /** Exit code for process termination */
    public readonly exitCode: ExitCode;
    /** Additional error context */
    public readonly context: ErrorContext | undefined;

    constructor(
        message: string,
        exitCode: ExitCode = ExitCode.GeneralError,
        context?: ErrorContext
    ) {
        super(message);
        this.name = 'CLIError';
        this.exitCode = exitCode;
        this.context = context;

        // Maintain proper stack trace in V8 environments
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, CLIError);
        }

        // Set cause if provided (for Error.cause support)
        if (context?.cause) {
            this.cause = context.cause;
        }
    }
}

/**
 * Format an error for display to the user
 * 
 * @param error - The error to format
 * @returns Formatted error string
 */
export function formatError(error: unknown): string {
    if (error instanceof CLIError) {
        let output = `Error: ${error.message}`;

        if (error.context) {
            if (error.context.arg) {
                output += `\n  Argument: ${error.context.arg}`;
            }
            if (error.context.value) {
                output += `\n  Value: ${error.context.value}`;
            }
            if (error.context.hint) {
                output += `\n  Hint: ${error.context.hint}`;
            }
        }

        return output;
    }

    if (error instanceof Error) {
        return `Error: ${error.message}`;
    }

    return `Error: ${String(error)}`;
}

/**
 * Handle an error and return the appropriate exit code
 * Logs the error to stderr and returns the exit code.
 * 
 * @param error - The error to handle
 * @returns Exit code for the process
 */
export function handleError(error: unknown): ExitCode {
    const formattedError = formatError(error);
    console.error(formattedError);

    if (error instanceof CLIError) {
        return error.exitCode;
    }

    return ExitCode.GeneralError;
}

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
export function withErrorHandling<T extends unknown[], R extends ExitCode>(
    fn: (...args: T) => Promise<R>
): (...args: T) => Promise<R> {
    return async (...args: T): Promise<R> => {
        try {
            return await fn(...args);
        } catch (error) {
            return handleError(error) as R;
        }
    };
}

/**
 * Create a CLI error for invalid arguments
 */
export function invalidArgError(
    message: string,
    arg: string,
    value?: string,
    hint?: string
): CLIError {
    return new CLIError(message, ExitCode.InvalidArgs, {
        arg,
        value,
        hint,
    });
}

/**
 * Create a CLI error for file not found
 */
export function fileNotFoundError(
    filePath: string,
    hint?: string
): CLIError {
    return new CLIError(`File not found: ${filePath}`, ExitCode.FileNotFoundError, {
        value: filePath,
        hint,
    });
}

/**
 * Create a CLI error for permission denied
 */
export function permissionError(
    path: string,
    hint?: string
): CLIError {
    return new CLIError(`Permission denied: ${path}`, ExitCode.PermissionError, {
        value: path,
        hint,
    });
}

/**
 * Create a CLI error for configuration issues
 */
export function configError(
    message: string,
    hint?: string
): CLIError {
    return new CLIError(message, ExitCode.ConfigError, {
        hint,
    });
}

/**
 * Create a CLI error for AI provider issues
 */
export function aiProviderError(
    message: string,
    provider: string,
    cause?: Error
): CLIError {
    return new CLIError(message, ExitCode.AIProviderError, {
        arg: '--provider',
        value: provider,
        hint: 'Check your API key and network connection',
        cause,
    });
}
