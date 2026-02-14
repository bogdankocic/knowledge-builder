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
import { toFileName, toTitleCase } from './types.js';
import * as path from 'node:path';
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
export class OpenClawFormatter {
    tool = 'openclaw';
    /**
     * Format a transformed skill for OpenClaw
     *
     * Creates:
     * - Main instructions.md file
     * - Reference files in references/ subdirectory
     * - Script files in scripts/ subdirectory
     */
    format(skill) {
        const files = [];
        const skillDir = toFileName(skill.name);
        // Main instructions.md file
        files.push({
            path: `.openclaw/skills/${skillDir}/instructions.md`,
            content: this.buildInstructionsFile(skill)
        });
        // Reference files
        for (const ref of skill.references) {
            if (ref.content) {
                const refFileName = toFileName(ref.name);
                files.push({
                    path: `.openclaw/skills/${skillDir}/references/${refFileName}.md`,
                    content: this.buildReferenceFile(ref)
                });
            }
        }
        // Script files
        for (const script of skill.scripts) {
            if (script.content) {
                const scriptFileName = toFileName(script.name);
                const ext = path.extname(script.path) || '.sh';
                files.push({
                    path: `.openclaw/skills/${skillDir}/scripts/${scriptFileName}${ext}`,
                    content: script.content
                });
            }
        }
        return { files };
    }
    /**
     * Get the output path for an OpenClaw skill instructions file
     */
    getOutputPath(skillName, projectRoot) {
        const skillDir = toFileName(skillName);
        return path.join(projectRoot, '.openclaw', 'skills', skillDir, 'instructions.md');
    }
    /**
     * Build the main instructions.md file content
     */
    buildInstructionsFile(skill) {
        const sections = [];
        // Header with skill metadata
        sections.push(`# ${toTitleCase(skill.name)}`);
        sections.push('');
        // Skill description/intent
        sections.push('## Intent');
        sections.push('');
        sections.push(`This skill provides guidance for ${toTitleCase(skill.name)} workflows.`);
        sections.push('');
        // Main instructions
        sections.push('## Instructions');
        sections.push('');
        sections.push(skill.content);
        sections.push('');
        // Reference links section
        if (skill.references.length > 0) {
            sections.push('## References');
            sections.push('');
            sections.push('Additional context files for this skill:');
            sections.push('');
            for (const ref of skill.references) {
                const refFileName = toFileName(ref.name);
                sections.push(`- [${ref.name}](references/${refFileName}.md)`);
            }
            sections.push('');
        }
        // Scripts section
        if (skill.scripts.length > 0) {
            sections.push('## Scripts');
            sections.push('');
            sections.push('Executable scripts for this skill:');
            sections.push('');
            for (const script of skill.scripts) {
                const scriptFileName = toFileName(script.name);
                const ext = path.extname(script.path) || '.sh';
                sections.push(`- [\`${script.name}\`](scripts/${scriptFileName}${ext})`);
            }
            sections.push('');
        }
        return sections.join('\n');
    }
    /**
     * Build a reference file content
     */
    buildReferenceFile(ref) {
        const sections = [];
        // Title
        sections.push(`# ${ref.name}`);
        sections.push('');
        // Path reference
        sections.push(`> Source: \`${ref.path}\``);
        sections.push('');
        // Content
        if (ref.content) {
            sections.push(ref.content);
            sections.push('');
        }
        return sections.join('\n');
    }
}
/**
 * Singleton instance of OpenClaw formatter
 */
export const openClawFormatter = new OpenClawFormatter();
//# sourceMappingURL=openclaw.js.map