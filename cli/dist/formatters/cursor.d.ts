/**
 * Cursor formatter for Knowledge Builder CLI
 *
 * Outputs skills to .cursor/rules/ directory in Markdown format with YAML frontmatter.
 * Cursor uses these rule files to provide context to the AI assistant.
 *
 * @see https://docs.cursor.sh/context/rules
 */
import type { Tool, TransformedSkill } from '../core/index.js';
import type { Formatter, FormattedOutput } from './types.js';
/**
 * Cursor-specific formatter
 *
 * Output structure:
 * .cursor/
 * └── rules/
 *     └── {skill-name}.md
 */
export declare class CursorFormatter implements Formatter {
    readonly tool: Tool;
    /**
     * Format a transformed skill for Cursor
     *
     * Creates a Markdown file with YAML frontmatter containing glob patterns.
     * References are embedded as sections within the main file.
     * Scripts are noted but not copied (Cursor doesn't support executable scripts).
     */
    format(skill: TransformedSkill): FormattedOutput;
    /**
     * Get the output path for a Cursor skill file
     */
    getOutputPath(skillName: string, projectRoot: string): string;
    /**
     * Build the complete skill file content
     */
    private buildSkillFile;
}
/**
 * Singleton instance of Cursor formatter
 */
export declare const cursorFormatter: CursorFormatter;
//# sourceMappingURL=cursor.d.ts.map