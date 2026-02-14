/**
 * Formatter factory for Knowledge Builder CLI
 *
 * Provides factory functions to get the appropriate formatter for each tool.
 * This module centralizes formatter instantiation and provides a clean API
 * for the rest of the application.
 */
import type { Tool } from '../core/index.js';
import type { Formatter } from './types.js';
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
export declare function getFormatter(tool: Tool): Formatter;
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
export declare function getFormatters(tools: Tool[]): Formatter[];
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
export declare function getAllFormatters(): Formatter[];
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
export declare function isToolSupported(tool: string): tool is Tool;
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
export declare function getSupportedTools(): Tool[];
//# sourceMappingURL=factory.d.ts.map