/**
 * Formatter factory for Knowledge Builder CLI
 * 
 * Provides factory functions to get the appropriate formatter for each tool.
 * This module centralizes formatter instantiation and provides a clean API
 * for the rest of the application.
 */

import type { Tool } from '../core/index.js';
import type { Formatter } from './types.js';
import { cursorFormatter } from './cursor.js';
import { kilocodeFormatter } from './kilocode.js';
import { claudeCodeFormatter } from './claude-code.js';
import { openClawFormatter } from './openclaw.js';
import { antigravityFormatter } from './antigravity.js';

/**
 * Map of tool names to their formatter instances
 */
const formatters: Record<Tool, Formatter> = {
    'cursor': cursorFormatter,
    'kilocode': kilocodeFormatter,
    'claude-code': claudeCodeFormatter,
    'openclaw': openClawFormatter,
    'antigravity': antigravityFormatter
};

/**
 * Get the formatter for a specific tool
 * 
 * @param tool - The tool name to get a formatter for
 * @returns The formatter instance for the specified tool
 * @throws Error if the tool is not supported
 * 
 * @example
 * ```typescript
 * const formatter = getFormatter('cursor');
 * const output = formatter.format(transformedSkill);
 * ```
 */
export function getFormatter(tool: Tool): Formatter {
    const formatter = formatters[tool];

    if (!formatter) {
        throw new Error(`Unsupported tool: ${tool}. Supported tools are: ${Object.keys(formatters).join(', ')}`);
    }

    return formatter;
}

/**
 * Get formatters for multiple tools
 * 
 * @param tools - Array of tool names to get formatters for
 * @returns Array of formatter instances for the specified tools
 * 
 * @example
 * ```typescript
 * const formatters = getFormatters(['cursor', 'kilocode']);
 * for (const formatter of formatters) {
 *   const output = formatter.format(transformedSkill);
 *   // Write output files...
 * }
 * ```
 */
export function getFormatters(tools: Tool[]): Formatter[] {
    return tools.map(tool => getFormatter(tool));
}

/**
 * Get all available formatters
 * 
 * @returns Array of all formatter instances
 * 
 * @example
 * ```typescript
 * const allFormatters = getAllFormatters();
 * console.log(`Available tools: ${allFormatters.map(f => f.tool).join(', ')}`);
 * ```
 */
export function getAllFormatters(): Formatter[] {
    return Object.values(formatters);
}

/**
 * Check if a tool is supported
 * 
 * @param tool - Tool name to check
 * @returns True if the tool has a formatter, false otherwise
 * 
 * @example
 * ```typescript
 * if (isToolSupported('cursor')) {
 *   const formatter = getFormatter('cursor');
 *   // ...
 * }
 * ```
 */
export function isToolSupported(tool: string): tool is Tool {
    return tool in formatters;
}

/**
 * Get list of all supported tool names
 * 
 * @returns Array of supported tool names
 * 
 * @example
 * ```typescript
 * const tools = getSupportedTools();
 * // ['cursor', 'kilocode', 'claude-code', 'openclaw', 'antigravity']
 * ```
 */
export function getSupportedTools(): Tool[] {
    return Object.keys(formatters) as Tool[];
}
