/**
 * Commands module barrel export
 * 
 * Exports all command handlers for the CLI application.
 */

// Generate command
export {
    generateCommand,
    runGenerate,
    previewGenerate,
    type GenerateOptions,
    type GenerateResult,
} from './generate.js';

// Interactive mode
export {
    runInteractive,
    interactiveMode,
    mergeSelections,
    shouldUseInteractive,
    type InteractiveSelections,
} from './interactive.js';