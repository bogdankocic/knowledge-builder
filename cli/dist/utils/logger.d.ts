/**
 * Logger
 *
 * Structured logging with levels and ANSI color support.
 * No external color libraries - uses native ANSI escape codes.
 */
/**
 * ANSI escape codes for terminal colors
 */
declare const ANSI: {
    readonly reset: "\u001B[0m";
    readonly red: "\u001B[31m";
    readonly green: "\u001B[32m";
    readonly yellow: "\u001B[33m";
    readonly blue: "\u001B[34m";
    readonly magenta: "\u001B[35m";
    readonly cyan: "\u001B[36m";
    readonly white: "\u001B[37m";
    readonly brightRed: "\u001B[91m";
    readonly brightGreen: "\u001B[92m";
    readonly brightYellow: "\u001B[93m";
    readonly brightBlue: "\u001B[94m";
    readonly brightMagenta: "\u001B[95m";
    readonly brightCyan: "\u001B[96m";
    readonly bold: "\u001B[1m";
    readonly dim: "\u001B[2m";
    readonly italic: "\u001B[3m";
    readonly underline: "\u001B[4m";
};
/**
 * Log level enumeration
 */
export declare enum LogLevel {
    debug = 0,
    info = 1,
    warn = 2,
    error = 3,
    success = 4
}
/**
 * Logger configuration
 */
interface LoggerConfig {
    /** Minimum log level to display */
    minLevel: LogLevel;
    /** Whether to use colors in output */
    useColors: boolean;
    /** Whether to include timestamps */
    showTimestamp: boolean;
    /** Prefix for all log messages */
    prefix: string;
}
/**
 * Log an informational message
 * Displays in cyan color
 *
 * @param message - The message to log
 *
 * @example
 * ```typescript
 * info('Starting analysis...');
 * // Output: ℹ Starting analysis...
 * ```
 */
export declare function info(message: string): void;
/**
 * Log a success message
 * Displays in green color
 *
 * @param message - The message to log
 *
 * @example
 * ```typescript
 * success('All files written successfully');
 * // Output: ✓ All files written successfully
 * ```
 */
export declare function success(message: string): void;
/**
 * Log a warning message
 * Displays in yellow color to stderr
 *
 * @param message - The warning message
 *
 * @example
 * ```typescript
 * warn('Some skills were skipped due to missing dependencies');
 * // Output: ⚠ Some skills were skipped due to missing dependencies
 * ```
 */
export declare function warn(message: string): void;
/**
 * Log an error message
 * Displays in red color to stderr
 *
 * @param message - The error message
 * @param error - Optional error object for additional details
 *
 * @example
 * ```typescript
 * error('Failed to write file', new Error('Permission denied'));
 * // Output: ✗ Failed to write file
 * //         Error: Permission denied
 * ```
 */
export declare function error(message: string, errorObj?: Error): void;
/**
 * Log a debug message
 * Only displays when DEBUG environment variable is set
 * Displays in dim/gray color
 *
 * @param message - The debug message
 *
 * @example
 * ```typescript
 * debug('Processing skill: testing');
 * // Output (only with DEBUG=1): • Processing skill: testing
 * ```
 */
export declare function debug(message: string): void;
/**
 * Check if debug mode is enabled
 *
 * @returns True if DEBUG environment variable is set
 */
export declare function isDebugEnabled(): boolean;
/**
 * Log a raw message without any formatting or indicators
 * Useful for outputting data or continuation of previous log
 *
 * @param message - The message to log
 */
export declare function raw(message: string): void;
/**
 * Log an empty line for visual separation
 */
export declare function newline(): void;
/**
 * Log a header with visual emphasis
 *
 * @param title - The header title
 */
export declare function header(title: string): void;
/**
 * Log a key-value pair
 * Useful for displaying configuration or results
 *
 * @param key - The key/label
 * @param value - The value
 */
export declare function kv(key: string, value: string | number | boolean): void;
/**
 * Configure the logger
 *
 * @param options - Partial logger configuration
 *
 * @example
 * ```typescript
 * configureLogger({
 *   showTimestamp: true,
 *   prefix: '[knowledge-builder]'
 * });
 * ```
 */
export declare function configureLogger(options: Partial<LoggerConfig>): void;
/**
 * Reset logger to default configuration
 */
export declare function resetLogger(): void;
/**
 * Get current logger configuration
 *
 * @returns Current configuration (read-only)
 */
export declare function getLoggerConfig(): Readonly<LoggerConfig>;
/**
 * Create a child logger with a fixed prefix
 *
 * @param prefix - Prefix for all log messages
 * @returns Logger functions with the prefix applied
 *
 * @example
 * ```typescript
 * const log = createLogger('[transformer]');
 * log.info('Processing skill...');
 * // Output: [transformer] ℹ Processing skill...
 * ```
 */
export declare function createLogger(prefix: string): {
    info: (message: string) => void;
    success: (message: string) => void;
    warn: (message: string) => void;
    error: (message: string, errorObj?: Error) => void;
    debug: (message: string) => void;
};
export { ANSI };
//# sourceMappingURL=logger.d.ts.map