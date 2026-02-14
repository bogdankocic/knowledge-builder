/**
 * Utils module barrel export
 * 
 * Exports all utility functions for progress reporting, logging,
 * and summary generation.
 */

// Progress reporting
export {
    startProgress,
    updateProgress,
    completeProgress,
    failProgress,
    subProgress,
    successProgress,
    failSubProgress,
    sectionHeader,
    separator,
    isProgressActive,
    getCurrentMessage,
    getElapsedTime,
} from './progress.js';

// Logging
export {
    info,
    success,
    warn,
    error,
    debug,
    raw,
    newline,
    header,
    kv,
    configureLogger,
    resetLogger,
    getLoggerConfig,
    createLogger,
    isDebugEnabled,
    LogLevel,
    ANSI,
} from './logger.js';

// Summary generation
export {
    generateSummary,
    generateDetailedBreakdown,
    generateCompactSummary,
    printSummary,
    calculateStats,
    createEmptyResult,
    createSuccessResult,
    createFailedResult,
    type ExecutionResult,
    type SummaryStats,
    type SummaryOptions,
} from './summary.js';
