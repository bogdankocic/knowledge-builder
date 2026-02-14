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

import type { Tool, TransformedSkill, Reference, Script } from '../core/index.js';
import type { Formatter, FormattedOutput, OutputFile } from './types.js';
import { toFileName, toTitleCase } from './types.js';
import * as path from 'node:path';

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
export class AntigravityFormatter implements Formatter {
    readonly tool: Tool = 'antigravity';

    /**
     * Format a transformed skill for Antigravity
     * 
     * Creates:
     * - Main YAML config file for the skill
     * - Reference files in references/{skill-name}/ subdirectory
     * - Script files in scripts/{skill-name}/ subdirectory
     */
    format(skill: TransformedSkill): FormattedOutput {
        const files: OutputFile[] = [];
        const skillName = toFileName(skill.name);

        // Main skill YAML file
        files.push({
            path: `.antigravity/skills/${skillName}.yaml`,
            content: this.buildSkillYaml(skill)
        });

        // Reference files
        for (const ref of skill.references) {
            if (ref.content) {
                const refFileName = toFileName(ref.name);
                files.push({
                    path: `.antigravity/references/${skillName}/${refFileName}.md`,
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
                    path: `.antigravity/scripts/${skillName}/${scriptFileName}${ext}`,
                    content: script.content
                });
            }
        }

        return { files };
    }

    /**
     * Get the output path for an Antigravity skill YAML file
     */
    getOutputPath(skillName: string, projectRoot: string): string {
        const skillFileName = toFileName(skillName);
        return path.join(projectRoot, '.antigravity', 'skills', `${skillFileName}.yaml`);
    }

    /**
     * Build the skill YAML configuration content
     */
    private buildSkillYaml(skill: TransformedSkill): string {
        const lines: string[] = [];

        // Skill metadata
        lines.push(`name: ${toTitleCase(skill.name)}`);
        lines.push(`description: Skill for ${toTitleCase(skill.name)} workflows`);
        lines.push(`enabled: true`);
        lines.push('');

        // Instructions section
        lines.push('instructions: |');
        lines.push('  # Overview');
        lines.push('  ');

        // Indent each line of content for YAML block scalar
        const indentedContent = skill.content
            .split('\n')
            .map(line => line ? `  ${line}` : '  ')
            .join('\n');
        lines.push(indentedContent);
        lines.push('');

        // References section
        if (skill.references.length > 0) {
            lines.push('references:');
            for (const ref of skill.references) {
                const refFileName = toFileName(ref.name);
                lines.push(`  - name: ${ref.name}`);
                lines.push(`    path: references/${toFileName(skill.name)}/${refFileName}.md`);
            }
            lines.push('');
        }

        // Scripts section
        if (skill.scripts.length > 0) {
            lines.push('scripts:');
            for (const script of skill.scripts) {
                const scriptFileName = toFileName(script.name);
                const ext = path.extname(script.path) || '.sh';
                lines.push(`  - name: ${script.name}`);
                lines.push(`    path: scripts/${toFileName(skill.name)}/${scriptFileName}${ext}`);
                lines.push(`    original: ${script.path}`);
            }
            lines.push('');
        }

        return lines.join('\n');
    }

    /**
     * Build a reference file content
     */
    private buildReferenceFile(ref: Reference): string {
        const sections: string[] = [];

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
 * Singleton instance of Antigravity formatter
 */
export const antigravityFormatter = new AntigravityFormatter();