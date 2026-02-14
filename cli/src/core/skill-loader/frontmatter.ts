/**
 * YAML Frontmatter Parser for SKILL.md files
 * 
 * Parses YAML frontmatter from skill files without external dependencies.
 * Handles the specific format used in Knowledge Builder skills:
 * - name: string
 * - description: string
 * - targets: array of tool names
 */

import { Tool, isTool } from '../index.js';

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
export function parseFrontmatter(content: string): ParseResult {
    // Check for frontmatter delimiters
    if (!content.startsWith('---')) {
        return {
            success: false,
            error: 'No frontmatter found: content must start with ---'
        };
    }

    // Find the closing delimiter
    const endIndex = content.indexOf('---', 3);
    if (endIndex === -1) {
        return {
            success: false,
            error: 'Malformed frontmatter: missing closing ---'
        };
    }

    // Extract frontmatter and content
    const frontmatterRaw = content.slice(3, endIndex).trim();
    const bodyContent = content.slice(endIndex + 3).trim();

    // Parse frontmatter lines
    const lines = frontmatterRaw.split('\n');
    const data: Record<string, unknown> = {};

    for (const line of lines) {
        const trimmedLine = line.trim();

        // Skip empty lines and comments
        if (!trimmedLine || trimmedLine.startsWith('#')) {
            continue;
        }

        // Parse key-value pair
        const colonIndex = trimmedLine.indexOf(':');
        if (colonIndex === -1) {
            continue; // Skip malformed lines
        }

        const key = trimmedLine.slice(0, colonIndex).trim();
        const valueStr = trimmedLine.slice(colonIndex + 1).trim();

        // Parse the value
        data[key] = parseValue(valueStr);
    }

    // Validate required fields
    if (typeof data.name !== 'string' || !data.name) {
        return {
            success: false,
            error: 'Missing required field: name'
        };
    }

    if (typeof data.description !== 'string' || !data.description) {
        return {
            success: false,
            error: 'Missing required field: description'
        };
    }

    // Validate and convert targets
    let targets: Tool[] = [];
    if (Array.isArray(data.targets)) {
        targets = (data.targets as string[]).filter(isTool);
    } else if (typeof data.targets === 'string') {
        // Handle single target as string
        if (isTool(data.targets)) {
            targets = [data.targets];
        }
    }

    // If no valid targets, default to all tools
    if (targets.length === 0) {
        targets = ['cursor', 'kilocode', 'claude-code', 'openclaw', 'antigravity'];
    }

    return {
        success: true,
        data: {
            name: data.name,
            description: data.description,
            targets,
            raw: frontmatterRaw,
            content: bodyContent
        }
    };
}

/**
 * Parse a YAML value string into appropriate JavaScript type
 * 
 * Handles:
 * - Arrays: [item1, item2, item3]
 * - Strings: plain text or "quoted text"
 * - Booleans: true/false
 * - Numbers: integers and floats
 */
function parseValue(value: string): unknown {
    // Empty value
    if (!value) {
        return '';
    }

    // Array format: [item1, item2, item3]
    if (value.startsWith('[') && value.endsWith(']')) {
        return parseArray(value);
    }

    // Quoted string
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
        return value.slice(1, -1);
    }

    // Boolean
    if (value.toLowerCase() === 'true') {
        return true;
    }
    if (value.toLowerCase() === 'false') {
        return false;
    }

    // Number
    const num = Number(value);
    if (!isNaN(num)) {
        return num;
    }

    // Default: string
    return value;
}

/**
 * Parse YAML array format: [item1, item2, item3]
 * 
 * @param value - Array string including brackets
 * @returns Array of parsed values
 */
function parseArray(value: string): unknown[] {
    // Remove brackets
    const inner = value.slice(1, -1).trim();

    if (!inner) {
        return [];
    }

    // Split by comma, handling potential whitespace
    const items: unknown[] = [];
    let currentItem = '';
    let depth = 0;
    let inQuote = false;
    let quoteChar = '';

    for (const char of inner) {
        // Track nested structures and quotes
        if ((char === '"' || char === "'") && depth === 0) {
            if (!inQuote) {
                inQuote = true;
                quoteChar = char;
            } else if (char === quoteChar) {
                inQuote = false;
            }
        }

        if (char === '[' || char === '{') {
            depth++;
        } else if (char === ']' || char === '}') {
            depth--;
        }

        // Split on comma at top level
        if (char === ',' && depth === 0 && !inQuote) {
            items.push(parseValue(currentItem.trim()));
            currentItem = '';
        } else {
            currentItem += char;
        }
    }

    // Don't forget the last item
    if (currentItem.trim()) {
        items.push(parseValue(currentItem.trim()));
    }

    return items;
}

/**
 * Extract just the body content (without frontmatter) from a SKILL.md file
 * 
 * @param content - Full file content including frontmatter
 * @returns Content without frontmatter, or original content if no frontmatter
 */
export function extractBody(content: string): string {
    if (!content.startsWith('---')) {
        return content;
    }

    const endIndex = content.indexOf('---', 3);
    if (endIndex === -1) {
        return content;
    }

    return content.slice(endIndex + 3).trim();
}
