/**
 * OpenClaw formatter for Knowledge Builder CLI
 *
 * Outputs skills to .openclaw/ directory in instructions.md format.
 * OpenClaw uses a skills/ subdirectory for skill definitions.
 *
 * Note: This is a basic implementation based on common patterns.
 * The exact format may need adjustment once OpenClaw specs are finalized.
 *
 * @see https://github.com/openclaw/openclaw
 */
import type { Tool, TransformedSkill } from '../core/index.js';
import type { Formatter, FormattedOutput } from './types.js';
/**
 * OpenClaw-specific formatter
 *
 * Output structure:
 * .openclaw/
 * skills/
 *   {skill-name}/
 *     instructions.md
 *     references/
 *       {ref-name}.md
 *     scripts/
 *       {script-name}.sh
 */
export declare class OpenClawFormatter implements Formatter {
    readonly tool: Tool;
    /**
     * Format a transformed skill for OpenClaw
     *
     * Creates:
     * - Main instructions.md file
     * - Reference files in references/ subdirectory
     * - Script files in scripts/ subdirectory
     */
    format(skill: TransformedSkill): FormattedOutput;
    /**
     * Get the output path for an OpenClaw skill instructions file
     */
    getOutputPath(skillName: string, projectRoot: string): string;
    /**
     * Build the main instructions.md file content
     */
    private buildInstructionsFile;
    /**
     * Build a reference file content
     */
    private buildReferenceFile;
}
/**
 * Singleton instance of OpenClaw formatter
 */
export declare const openClawFormatter: OpenClawFormatter;
//# sourceMappingURL=openclaw.d.ts.map