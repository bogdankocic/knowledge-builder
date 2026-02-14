/**
 * Logger
 * 
 * Structured logging with levels and ANSI color support.
 * No external color libraries - uses native ANSI escape codes.
 */

/**
 * ANSI escape codes for terminal colors
 */
const ANSI = {
    // Reset
    reset: '\x1b[0m',

    // Text colors
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',

    // Bright text colors
    brightRed: '\x1b[91m',
    brightGreen: '\x1b[92m',
    brightYellow: '\x1b[93m',
    brightBlue: '\x1b[94m',
    brightMagenta: '\x1b[95m',
    brightCyan: '\x1b[96m',

    // Text styles
    bold: '\x1b[1m',
    dim: '\x1b[2m',
    italic: '\x1b[3m',
    underline: '\x1b[4m',
} as const;

/**
 * Log level enumeration
 */
export enum LogLevel {
    debug = 0,
    info = 1,
    warn = 2,
    error = 3,
    success = 4,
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
 * Default logger configuration
 */
const defaultConfig: LoggerConfig = {
    minLevel: LogLevel.info,
    useColors: true,
    showTimestamp: false,
    prefix: '',
};

/**
 * Global logger configuration
 */
let config: LoggerConfig = { ...defaultConfig };

/**
 * Check if colors should be used
 * Respects NO_COLOR environment variable and TTY detection
 */
function shouldUseColors(): boolean {
    // Respect NO_COLOR environment variable
    if (process.env.NO_COLOR !== undefined) {
        return false;
    }

    // Check if stdout is a TTY
    if (!process.stdout.isTTY) {
        return false;
    }

    return config.useColors;
}

/**
 * Apply color to text if colors are enabled
 * 
 * @param text - Text to colorize
 * @param color - ANSI color code
 * @returns Colorized text or original text if colors disabled
 */
function colorize(text: string, color: string): string {
    if (!shouldUseColors()) {
        return text;
    }
    return `${color}${text}${ANSI.reset}`;
}

/**
 * Format timestamp for log messages
 * 
 * @returns Formatted timestamp string
 */
function formatTimestamp(): string {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const ms = now.getMilliseconds().toString().padStart(3, '0');
    return `${hours}:${minutes}:${seconds}.${ms}`;
}

/**
 * Build the log prefix with optional timestamp and configured prefix
 */
function buildPrefix(): string {
    let prefix = '';

    if (config.showTimestamp) {
        prefix += `[${formatTimestamp()}] `;
    }

    if (config.prefix) {
        prefix += `${config.prefix} `;
    }

    return prefix;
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
export function info(message: string): void {
    if (config.minLevel > LogLevel.info) return;

    const prefix = buildPrefix();
    const indicator = colorize('ℹ', ANSI.cyan);
    console.log(`${prefix}${indicator} ${message}`);
}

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
export function success(message: string): void {
    if (config.minLevel > LogLevel.success) return;

    const prefix = buildPrefix();
    const indicator = colorize('✓', ANSI.green);
    console.log(`${prefix}${indicator} ${message}`);
}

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
export function warn(message: string): void {
    if (config.minLevel > LogLevel.warn) return;

    const prefix = buildPrefix();
    const indicator = colorize('⚠', ANSI.yellow);
    console.error(`${prefix}${indicator} ${message}`);
}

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
export function error(message: string, errorObj?: Error): void {
    if (config.minLevel > LogLevel.error) return;

    const prefix = buildPrefix();
    const indicator = colorize('✗', ANSI.red);
    const errorMessage = colorize(message, ANSI.red);

    console.error(`${prefix}${indicator} ${errorMessage}`);

    if (errorObj) {
        const errorDetails = colorize(`  Error: ${errorObj.message}`, ANSI.dim);
        console.error(errorDetails);

        // Show stack trace in debug mode
        if (isDebugEnabled() && errorObj.stack) {
            const stackLines = errorObj.stack.split('\n').slice(1);
            for (const line of stackLines) {
                console.error(colorize(`  ${line.trim()}`, ANSI.dim));
            }
        }
    }
}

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
export function debug(message: string): void {
    if (!isDebugEnabled()) return;

    const prefix = buildPrefix();
    const indicator = colorize('•', ANSI.dim);
    const debugMessage = colorize(message, ANSI.dim);
    console.log(`${prefix}${indicator} ${debugMessage}`);
}

/**
 * Check if debug mode is enabled
 * 
 * @returns True if DEBUG environment variable is set
 */
export function isDebugEnabled(): boolean {
    return process.env.DEBUG !== undefined && process.env.DEBUG !== '';
}

/**
 * Log a raw message without any formatting or indicators
 * Useful for outputting data or continuation of previous log
 * 
 * @param message - The message to log
 */
export function raw(message: string): void {
    console.log(message);
}

/**
 * Log an empty line for visual separation
 */
export function newline(): void {
    console.log();
}

/**
 * Log a header with visual emphasis
 * 
 * @param title - The header title
 */
export function header(title: string): void {
    const prefix = buildPrefix();
    const headerText = colorize(title, ANSI.bold + ANSI.brightCyan);
    console.log(`\n${prefix}${headerText}`);
}

/**
 * Log a key-value pair
 * Useful for displaying configuration or results
 * 
 * @param key - The key/label
 * @param value - The value
 */
export function kv(key: string, value: string | number | boolean): void {
    const prefix = buildPrefix();
    const keyText = colorize(key, ANSI.cyan);
    const valueText = colorize(String(value), ANSI.white);
    console.log(`${prefix}${keyText}: ${valueText}`);
}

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
export function configureLogger(options: Partial<LoggerConfig>): void {
    config = { ...config, ...options };
}

/**
 * Reset logger to default configuration
 */
export function resetLogger(): void {
    config = { ...defaultConfig };
}

/**
 * Get current logger configuration
 * 
 * @returns Current configuration (read-only)
 */
export function getLoggerConfig(): Readonly<LoggerConfig> {
    return { ...config };
}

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
export function createLogger(prefix: string): {
    info: (message: string) => void;
    success: (message: string) => void;
    warn: (message: string) => void;
    error: (message: string, errorObj?: Error) => void;
    debug: (message: string) => void;
} {
    const fullPrefix = config.prefix ? `${config.prefix}${prefix}` : prefix;

    return {
        info: (message: string) => {
            const savedPrefix = config.prefix;
            config.prefix = fullPrefix;
            info(message);
            config.prefix = savedPrefix;
        },
        success: (message: string) => {
            const savedPrefix = config.prefix;
            config.prefix = fullPrefix;
            success(message);
            config.prefix = savedPrefix;
        },
        warn: (message: string) => {
            const savedPrefix = config.prefix;
            config.prefix = fullPrefix;
            warn(message);
            config.prefix = savedPrefix;
        },
        error: (message: string, errorObj?: Error) => {
            const savedPrefix = config.prefix;
            config.prefix = fullPrefix;
            error(message, errorObj);
            config.prefix = savedPrefix;
        },
        debug: (message: string) => {
            const savedPrefix = config.prefix;
            config.prefix = fullPrefix;
            debug(message);
            config.prefix = savedPrefix;
        },
    };
}

// Export ANSI codes for advanced usage
export { ANSI };
