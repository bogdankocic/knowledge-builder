/**
 * Formatter type definitions for Knowledge Builder CLI
 * 
 * This module defines the interfaces that all tool-specific formatters must implement.
 * Formatters transform TransformedSkill objects into tool-specific output files.
 */

import type { Tool, TransformedSkill } from '../core/index.js';

// ============================================================================
// Output Types
// ============================================================================

/**
 * Represents a single output file to be written
 */
export interface OutputFile {
    /** Relative path from project root */
    path: string;
    /** File content */
    content: string;
}

/**
 * Result of formatting a skill for a specific tool
 */
export interface FormattedOutput {
    /** All files that should be written */
    files: OutputFile[];
}

// ============================================================================
// Formatter Interface
// ============================================================================

/**
 * Interface for tool-specific formatters
 * 
 * Each supported AI tool must have a formatter that implements this interface.
 * The formatter is responsible for:
 * - Converting transformed skill content to the tool's format
 * - Determining the correct output paths
 * - Handling references and scripts appropriately
 */
export interface Formatter {
    /** The tool this formatter produces output for */
    readonly tool: Tool;

    /**
     * Format a transformed skill into tool-specific output files
     * 
     * @param skill - The transformed skill to format
     * @returns Formatted output containing all files to write
     */
    format(skill: TransformedSkill): FormattedOutput;

    /**
     * Get the primary output path for a skill
     * 
     * @param skillName - Name of the skill
     * @param projectRoot - Absolute path to the project root
     * @returns Absolute path where the main skill file should be written
     */
    getOutputPath(skillName: string, projectRoot: string): string;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Converts a skill name to a file-safe name
 * 
 * @param name - Skill name (may contain spaces, special chars)
 * @returns File-safe name (lowercase, hyphens for spaces)
 */
export function toFileName(name: string): string {
    return name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
}

/**
 * Converts a skill name to a title case display name
 * 
 * @param name - Skill name
 * @returns Title case name for display
 */
export function toTitleCase(name: string): string {
    return name
        .split(/[-\s]+/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}
