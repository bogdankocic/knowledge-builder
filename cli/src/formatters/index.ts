/**
 * Formatters module for Knowledge Builder CLI
 * 
 * This module provides tool-specific formatters that transform skills
 * into the appropriate output format for each supported AI coding assistant.
 * 
 * @example
 * ```typescript
 * import { getFormatter, getFormatters } from './formatters/index.js';
 * 
 * // Get a single formatter
 * const cursorFormatter = getFormatter('cursor');
 * const output = cursorFormatter.format(transformedSkill);
 * 
 * // Get multiple formatters
 * const formatters = getFormatters(['cursor', 'kilocode']);
 * for (const formatter of formatters) {
 *   const output = formatter.format(transformedSkill);
 *   // Write output files...
 * }
 * ```
 */

// Types
export type { Formatter, FormattedOutput, OutputFile } from './types.js';
export { toFileName, toTitleCase } from './types.js';

// Formatters
export { CursorFormatter, cursorFormatter } from './cursor.js';
export { KilocodeFormatter, kilocodeFormatter } from './kilocode.js';
export { ClaudeCodeFormatter, claudeCodeFormatter } from './claude-code.js';
export { OpenClawFormatter, openClawFormatter } from './openclaw.js';
export { AntigravityFormatter, antigravityFormatter } from './antigravity.js';

// Factory functions
export {
    getFormatter,
    getFormatters,
    getAllFormatters,
    isToolSupported,
    getSupportedTools
} from './factory.js';
