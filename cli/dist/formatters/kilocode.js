/**
 * Kilocode formatter for Knowledge Builder CLI
 *
 * Outputs skills to .kilocode/skills/ directory in SKILL.md format with YAML frontmatter.
 * Kilocode supports a rich skill structure with references and scripts subdirectories.
 *
 * @see https://github.com/kilocode/kilocode
 */
import { toFileName, toTitleCase } from './types.js';
import * as path from 'node:path';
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
export class KilocodeFormatter {
    tool = 'kilocode';
    /**
     * Format a transformed skill for Kilocode
     *
     * Creates:
     * - Main SKILL.md file with YAML frontmatter
     * - Reference files in references/ subdirectory
     * - Script files in scripts/ subdirectory
     */
    format(skill) {
        const files = [];
        const skillDir = toFileName(skill.name);
        // Main SKILL.md file
        files.push({
            path: `.kilocode/skills/${skillDir}/SKILL.md`,
            content: this.buildSkillFile(skill)
        });
        // Reference files
        for (const ref of skill.references) {
            if (ref.content) {
                const refFileName = toFileName(ref.name);
                files.push({
                    path: `.kilocode/skills/${skillDir}/references/${refFileName}.md`,
                    content: this.buildReferenceFile(ref)
                });
            }
        }
        // Script files
        for (const script of skill.scripts) {
            if (script.content) {
                const scriptFileName = toFileName(script.name);
                // Preserve original extension or default to .sh
                const ext = path.extname(script.path) || '.sh';
                files.push({
                    path: `.kilocode/skills/${skillDir}/scripts/${scriptFileName}${ext}`,
                    content: script.content
                });
            }
        }
        return { files };
    }
    /**
     * Get the output path for a Kilocode skill directory
     */
    getOutputPath(skillName, projectRoot) {
        const skillDir = toFileName(skillName);
        return path.join(projectRoot, '.kilocode', 'skills', skillDir, 'SKILL.md');
    }
    /**
     * Build the main SKILL.md file content
     */
    buildSkillFile(skill) {
        const sections = [];
        // YAML frontmatter
        sections.push('---');
        sections.push(`name: ${toFileName(skill.name)}`);
        sections.push(`description: Skill for ${toTitleCase(skill.name)}`);
        sections.push('---');
        sections.push('');
        // Skill title
        sections.push(`# ${toTitleCase(skill.name)}`);
        sections.push('');
        // Main content
        sections.push(skill.content);
        sections.push('');
        // Reference links section
        if (skill.references.length > 0) {
            sections.push('## References');
            sections.push('');
            sections.push('Load these references for additional context:');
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
                sections.push(`- [\`${script.name}\`](scripts/${scriptFileName}${ext}) - ${script.path}`);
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
 * Singleton instance of Kilocode formatter
 */
export const kilocodeFormatter = new KilocodeFormatter();
//# sourceMappingURL=kilocode.js.map