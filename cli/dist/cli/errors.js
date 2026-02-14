/**
 * CLI Error Handling
 *
 * Custom error class with exit codes and error formatting.
 * Provides structured error handling for the CLI application.
 */
/**
 * Exit codes for CLI application
 */
export var ExitCode;
(function (ExitCode) {
    ExitCode[ExitCode["Success"] = 0] = "Success";
    ExitCode[ExitCode["GeneralError"] = 1] = "GeneralError";
    ExitCode[ExitCode["InvalidArgs"] = 2] = "InvalidArgs";
    ExitCode[ExitCode["ConfigError"] = 3] = "ConfigError";
    ExitCode[ExitCode["FileNotFoundError"] = 4] = "FileNotFoundError";
    ExitCode[ExitCode["PermissionError"] = 5] = "PermissionError";
    ExitCode[ExitCode["NetworkError"] = 6] = "NetworkError";
    ExitCode[ExitCode["AIProviderError"] = 7] = "AIProviderError";
    ExitCode[ExitCode["TransformError"] = 8] = "TransformError";
    ExitCode[ExitCode["WriteError"] = 9] = "WriteError";
})(ExitCode || (ExitCode = {}));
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
    exitCode;
    /** Additional error context */
    context;
    constructor(message, exitCode = ExitCode.GeneralError, context) {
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
export function formatError(error) {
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
export function handleError(error) {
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
export function withErrorHandling(fn) {
    return async (...args) => {
        try {
            return await fn(...args);
        }
        catch (error) {
            return handleError(error);
        }
    };
}
/**
 * Create a CLI error for invalid arguments
 */
export function invalidArgError(message, arg, value, hint) {
    return new CLIError(message, ExitCode.InvalidArgs, {
        arg,
        value,
        hint,
    });
}
/**
 * Create a CLI error for file not found
 */
export function fileNotFoundError(filePath, hint) {
    return new CLIError(`File not found: ${filePath}`, ExitCode.FileNotFoundError, {
        value: filePath,
        hint,
    });
}
/**
 * Create a CLI error for permission denied
 */
export function permissionError(path, hint) {
    return new CLIError(`Permission denied: ${path}`, ExitCode.PermissionError, {
        value: path,
        hint,
    });
}
/**
 * Create a CLI error for configuration issues
 */
export function configError(message, hint) {
    return new CLIError(message, ExitCode.ConfigError, {
        hint,
    });
}
/**
 * Create a CLI error for AI provider issues
 */
export function aiProviderError(message, provider, cause) {
    return new CLIError(message, ExitCode.AIProviderError, {
        arg: '--provider',
        value: provider,
        hint: 'Check your API key and network connection',
        cause,
    });
}
//# sourceMappingURL=errors.js.map