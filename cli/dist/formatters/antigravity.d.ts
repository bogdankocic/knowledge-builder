/**
 * Antigravity formatter for Knowledge Builder CLI
 *
 * Outputs skills to .antigravity/ directory in YAML config format.
 * Antigravity uses a skills/ subdirectory with YAML configuration files.
 *
 * Note: This is a basic implementation based on common patterns.
 * The exact format may need adjustment once Antigravity specs are finalized.
 *
 * @see https://github.com/antigravity/antigravity
 */
import type { Tool, TransformedSkill } from '../core/index.js';
import type { Formatter, FormattedOutput } from './types.js';
/**
 * Antigravity-specific formatter
 *
 * Output structure:
 * .antigravity/
 * skills/
 *   {skill-name}.yaml
 * references/
 *   {skill-name}/
 *     {ref-name}.md
 * scripts/
 *   {skill-name}/
 *     {script-name}.sh
 */
export declare class AntigravityFormatter implements Formatter {
    readonly tool: Tool;
    /**
     * Format a transformed skill for Antigravity
     *
     * Creates:
     * - Main YAML config file for the skill
     * - Reference files in references/{skill-name}/ subdirectory
     * - Script files in scripts/{skill-name}/ subdirectory
     */
    format(skill: TransformedSkill): FormattedOutput;
    /**
     * Get the output path for an Antigravity skill YAML file
     */
    getOutputPath(skillName: string, projectRoot: string): string;
    /**
     * Build the skill YAML configuration content
     */
    private buildSkillYaml;
    /**
     * Build a reference file content
     */
    private buildReferenceFile;
}
/**
 * Singleton instance of Antigravity formatter
 */
export declare const antigravityFormatter: AntigravityFormatter;
//# sourceMappingURL=antigravity.d.ts.map