/**
 * Kilocode formatter for Knowledge Builder CLI
 *
 * Outputs skills to .kilocode/skills/ directory in SKILL.md format with YAML frontmatter.
 * Kilocode supports a rich skill structure with references and scripts subdirectories.
 *
 * @see https://github.com/kilocode/kilocode
 */
import type { Tool, TransformedSkill } from '../core/index.js';
import type { Formatter, FormattedOutput } from './types.js';
/**
 * Kilocode-specific formatter
 *
 * Output structure:
 * .kilocode/
 * skills/
 *   {skill-name}/
 *     SKILL.md
 *     references/
 *       {ref-name}.md
 *     scripts/
 *       {script-name}.sh
 */
export declare class KilocodeFormatter implements Formatter {
    readonly tool: Tool;
    /**
     * Format a transformed skill for Kilocode
     *
     * Creates:
     * - Main SKILL.md file with YAML frontmatter
     * - Reference files in references/ subdirectory
     * - Script files in scripts/ subdirectory
     */
    format(skill: TransformedSkill): FormattedOutput;
    /**
     * Get the output path for a Kilocode skill directory
     */
    getOutputPath(skillName: string, projectRoot: string): string;
    /**
     * Build the main SKILL.md file content
     */
    private buildSkillFile;
    /**
     * Build a reference file content
     */
    private buildReferenceFile;
}
/**
 * Singleton instance of Kilocode formatter
 */
export declare const kilocodeFormatter: KilocodeFormatter;
//# sourceMappingURL=kilocode.d.ts.map