/**
 * Formatter type definitions for Knowledge Builder CLI
 *
 * This module defines the interfaces that all tool-specific formatters must implement.
 * Formatters transform TransformedSkill objects into tool-specific output files.
 */
// ============================================================================
// Helper Functions
// ============================================================================
/**
 * Converts a skill name to a file-safe name
 *
 * @param name - Skill name (may contain spaces, special chars)
 * @returns File-safe name (lowercase, hyphens for spaces)
 */
export function toFileName(name) {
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
export function toTitleCase(name) {
    return name
        .split(/[-\s]+/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}
//# sourceMappingURL=types.js.map