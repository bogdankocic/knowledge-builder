/**
 * YAML Frontmatter Parser for SKILL.md files
 *
 * Parses YAML frontmatter from skill files without external dependencies.
 * Handles the specific format used in Knowledge Builder skills:
 * - name: string
 * - description: string
 * - targets: array of tool names
 */
import { Tool } from '../index.js';
/**
 * Parsed frontmatter data from a SKILL.md file
 */
export interface ParsedFrontmatter {
    name: string;
    description: string;
    targets: Tool[];
    raw: string;
    content: string;
}
/**
 * Result of parsing attempt - either success or error
 */
export interface ParseResult {
    success: boolean;
    data?: ParsedFrontmatter;
    error?: string;
}
/**
 * Parse YAML frontmatter from SKILL.md content
 *
 * @param content - Full file content including frontmatter
 * @returns ParseResult with parsed data or error message
 */
export declare function parseFrontmatter(content: string): ParseResult;
/**
 * Extract just the body content (without frontmatter) from a SKILL.md file
 *
 * @param content - Full file content including frontmatter
 * @returns Content without frontmatter, or original content if no frontmatter
 */
export declare function extractBody(content: string): string;
//# sourceMappingURL=frontmatter.d.ts.map