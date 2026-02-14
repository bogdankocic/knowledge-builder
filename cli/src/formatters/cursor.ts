/**
 * Cursor formatter for Knowledge Builder CLI
 * 
 * Outputs skills to .cursor/rules/ directory in Markdown format with YAML frontmatter.
 * Cursor uses these rule files to provide context to the AI assistant.
 * 
 * @see https://docs.cursor.sh/context/rules
 */

import type { Tool, TransformedSkill, Reference, Script } from '../core/index.js';
import type { Formatter, FormattedOutput, OutputFile } from './types.js';
import { toFileName, toTitleCase } from './types.js';
import * as path from 'node:path';

/**
 * Cursor-specific formatter
 * 
 * Output structure:
 * .cursor/
 * └── rules/
 *     └── {skill-name}.md
 */
export class CursorFormatter implements Formatter {
    readonly tool: Tool = 'cursor';

    /**
     * Format a transformed skill for Cursor
     * 
     * Creates a Markdown file with YAML frontmatter containing glob patterns.
     * References are embedded as sections within the main file.
     * Scripts are noted but not copied (Cursor doesn't support executable scripts).
     */
    format(skill: TransformedSkill): FormattedOutput {
        const files: OutputFile[] = [];
        const fileName = toFileName(skill.name);

        // Build the main skill file content
        const content = this.buildSkillFile(skill);

        files.push({
            path: `.cursor/rules/${fileName}.md`,
            content
        });

        return { files };
    }

    /**
     * Get the output path for a Cursor skill file
     */
    getOutputPath(skillName: string, projectRoot: string): string {
        const fileName = toFileName(skillName);
        return path.join(projectRoot, '.cursor', 'rules', `${fileName}.md`);
    }

    /**
     * Build the complete skill file content
     */
    private buildSkillFile(skill: TransformedSkill): string {
        const sections: string[] = [];

        // YAML frontmatter with glob patterns
        sections.push('---');
        sections.push('globs: ["**/*"]');
        sections.push('---');
        sections.push('');

        // Skill title
        sections.push(`# ${toTitleCase(skill.name)}`);
        sections.push('');

        // Main content
        sections.push(skill.content);
        sections.push('');

        // Add references as embedded sections
        if (skill.references.length > 0) {
            sections.push('## References');
            sections.push('');

            for (const ref of skill.references) {
                sections.push(`### ${ref.name}`);
                sections.push('');
                if (ref.content) {
                    sections.push(ref.content);
                    sections.push('');
                }
            }
        }

        // Note about scripts (Cursor doesn't support executable scripts)
        if (skill.scripts.length > 0) {
            sections.push('## Scripts');
            sections.push('');
            sections.push('> **Note:** Cursor does not support executable scripts. The following scripts are available but must be run manually:');
            sections.push('');

            for (const script of skill.scripts) {
                sections.push(`- \`${script.name}\`: ${script.path}`);
            }
            sections.push('');
        }

        return sections.join('\n');
    }
}

/**
 * Singleton instance of Cursor formatter
 */
export const cursorFormatter = new CursorFormatter();
