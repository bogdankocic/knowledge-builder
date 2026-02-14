/**
 * Generate Command Handler
 * 
 * Main command handler that orchestrates the full workflow:
 * 1. Parse options
 * 2. Analyze project
 * 3. Load skills
 * 4. Transform skills
 * 5. Write output
 * 6. Generate summary
 */

import { resolve, join } from 'path';
import type { CLIOptions, Tool, GenericSkill, ProjectAnalysis, TransformedSkill } from '../../core/index.js';
import {
    analyzeProject,
    loadAllSkills,
    listAvailableSkills,
    transformSkill,
    canTransform,
    writeSkill,
} from '../../core/index.js';
import { getFormatter, getFormatters } from '../../formatters/index.js';
import { getProvider, hasApiKey } from '../../providers/index.js';
import {
    startProgress,
    updateProgress,
    completeProgress,
    failProgress,
    subProgress,
    successProgress,
    failSubProgress,
    separator,
} from '../../utils/progress.js';
import { info, success, warn, error, debug, newline } from '../../utils/logger.js';
import {
    generateSummary,
    printSummary,
    ExecutionResult,
    createSuccessResult,
    createFailedResult,
    calculateStats,
} from '../../utils/summary.js';
import { CLIError, ExitCode } from '../errors.js';

/**
 * Options for the generate command
 */
export interface GenerateOptions {
    /** CLI options from argument parser */
    cliOptions: CLIOptions;
    /** Path to master skills directory */
    masterPath: string;
    /** Callback for interactive mode */
    onInteractivePrompt?: (availableSkills: string[]) => Promise<string[]>;
}

/**
 * Result of the generate command
 */
export interface GenerateResult {
    /** Exit code */
    exitCode: ExitCode;
    /** Execution results for summary */
    results: ExecutionResult[];
    /** Project analysis */
    analysis: ProjectAnalysis | null;
}

/**
 * Main generate command handler
 * 
 * Orchestrates the full workflow for generating tool-specific skills.
 * 
 * @param options - Generate command options
 * @returns Generate result with exit code and execution results
 * 
 * @example
 * ```typescript
 * const result = await generateCommand({
 *   cliOptions: {
 *     project: '/path/to/project',
 *     tools: ['cursor', 'kilocode'],
 *     skills: [],
 *     // ... other options
 *   },
 *   masterPath: '/path/to/master'
 * });
 * 
 * process.exit(result.exitCode);
 * ```
 */
export async function generateCommand(options: GenerateOptions): Promise<GenerateResult> {
    const { cliOptions, masterPath } = options;
    const results: ExecutionResult[] = [];
    let analysis: ProjectAnalysis | null = null;

    const totalStartTime = Date.now();

    try {
        // Step 1: Analyze project
        startProgress('Analyzing project...');

        analysis = await analyzeProject(cliOptions.project);

        const detectedTech = [
            ...analysis.techStack.languages,
            ...analysis.techStack.frameworks,
            ...analysis.techStack.databases,
        ].filter(Boolean);

        if (detectedTech.length > 0) {
            completeProgress(`Detected: ${detectedTech.join(', ')}`);
        } else {
            completeProgress('Project analyzed (no specific tech detected)');
        }

        // Step 2: Load skills
        startProgress(`Loading skills from ${masterPath}/...`);

        const availableSkills = await listAvailableSkills(masterPath);

        if (availableSkills.length === 0) {
            failProgress('No skills found in master directory');
            throw new CLIError(
                'No skills available to transform',
                ExitCode.FileNotFoundError,
                { hint: `Check that ${masterPath}/skills/ contains skill directories with SKILL.md files` }
            );
        }

        // Determine which skills to process
        let skillsToProcess: string[] = cliOptions.skills;

        // If no specific skills requested, process all
        if (skillsToProcess.length === 0) {
            skillsToProcess = availableSkills;
        }

        // Validate requested skills exist
        const invalidSkills = skillsToProcess.filter(s => !availableSkills.includes(s));
        if (invalidSkills.length > 0) {
            failProgress(`Invalid skill(s): ${invalidSkills.join(', ')}`);
            throw new CLIError(
                `Requested skills not found: ${invalidSkills.join(', ')}`,
                ExitCode.FileNotFoundError,
                { hint: `Available skills: ${availableSkills.join(', ')}` }
            );
        }

        // Load the actual skill content
        const allSkills = await loadAllSkills(masterPath);
        const skills = allSkills.filter(s => skillsToProcess.includes(s.name));

        completeProgress(`Loaded ${skills.length} skill${skills.length !== 1 ? 's' : ''}: ${skills.map(s => s.name).join(', ')}`);

        // Step 3: Check AI provider
        if (!hasApiKey(cliOptions.provider)) {
            warn(`No API key found for provider: ${cliOptions.provider}`);
            warn(`Set environment variable: ${cliOptions.provider === 'openai' ? 'OPENAI_API_KEY' : cliOptions.provider === 'claude' ? 'ANTHROPIC_API_KEY' : 'GOOGLE_API_KEY'}`);

            if (!cliOptions.dryRun) {
                throw new CLIError(
                    `API key required for ${cliOptions.provider} provider`,
                    ExitCode.ConfigError,
                    { hint: 'Set the appropriate API key environment variable or use --dry-run to preview' }
                );
            }
        }

        // Step 4: Transform and write skills for each tool
        for (const tool of cliOptions.tools) {
            newline();
            startProgress(`Transforming skills for ${tool}...`);

            const formatter = getFormatter(tool);
            const provider = getProvider(cliOptions.provider);

            for (const skill of skills) {
                const skillStartTime = Date.now();

                // Check if skill targets this tool
                if (!canTransform(skill, tool)) {
                    debug(`Skipping ${skill.name} - not configured for ${tool}`);
                    continue;
                }

                try {
                    // Transform the skill
                    const transformedSkill = await transformSkill(
                        skill,
                        tool,
                        analysis,
                        cliOptions.context || undefined,
                        {
                            provider,
                            stream: cliOptions.stream,
                        }
                    );

                    subProgress(`Transformed: ${skill.name}`);

                    // Write the skill
                    const writeResult = await writeSkill(
                        transformedSkill,
                        formatter,
                        cliOptions.project,
                        {
                            dryRun: cliOptions.dryRun,
                            overwrite: !cliOptions.update,
                            backupExisting: cliOptions.update,
                            createDirs: true,
                        }
                    );

                    const duration = Date.now() - skillStartTime;

                    if (writeResult.success) {
                        successProgress(`Wrote: ${writeResult.filesWritten[0] || `${tool}/${skill.name}`}`);

                        results.push(createSuccessResult(
                            skill.name,
                            tool,
                            writeResult.filesWritten.length,
                            duration
                        ));
                    } else {
                        failSubProgress(`Failed to write: ${writeResult.errors.map(e => e.error).join(', ')}`);

                        results.push(createFailedResult(
                            skill.name,
                            tool,
                            writeResult.errors.map(e => e.error).join(', '),
                            duration
                        ));
                    }
                } catch (err) {
                    const duration = Date.now() - skillStartTime;
                    const errorMessage = err instanceof Error ? err.message : 'Unknown error';

                    failSubProgress(`Failed: ${skill.name} - ${errorMessage}`);

                    results.push(createFailedResult(skill.name, tool, errorMessage, duration));

                    // Continue with other skills instead of failing completely
                    debug(`Error details: ${errorMessage}`);
                }
            }

            const toolResults = results.filter(r => r.tool === tool);
            const successCount = toolResults.filter(r => r.success).length;
            completeProgress(`${successCount}/${toolResults.length} skills transformed for ${tool}`);
        }

        // Step 5: Print summary
        newline();
        separator();

        printSummary(results, {
            projectPath: cliOptions.project,
            showTiming: true,
        });

        // Return appropriate exit code
        const stats = calculateStats(results);

        if (stats.failedSkills === 0) {
            return { exitCode: ExitCode.Success, results, analysis };
        } else if (stats.successfulSkills > 0) {
            return { exitCode: ExitCode.GeneralError, results, analysis };
        } else {
            return { exitCode: ExitCode.TransformError, results, analysis };
        }

    } catch (err) {
        // Handle unexpected errors
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';

        failProgress(errorMessage);

        if (err instanceof CLIError) {
            throw err;
        }

        throw new CLIError(
            `Generation failed: ${errorMessage}`,
            ExitCode.GeneralError,
            { cause: err instanceof Error ? err : undefined }
        );
    }
}

/**
 * Run the generate command with error handling
 * 
 * @param options - Generate command options
 * @returns Exit code for process
 */
export async function runGenerate(options: GenerateOptions): Promise<ExitCode> {
    try {
        const result = await generateCommand(options);
        return result.exitCode;
    } catch (err) {
        if (err instanceof CLIError) {
            error(err.message);
            if (err.context?.hint) {
                info(`Hint: ${err.context.hint}`);
            }
            return err.exitCode;
        }

        error('Unexpected error', err instanceof Error ? err : undefined);
        return ExitCode.GeneralError;
    }
}

/**
 * Preview what would be generated without actually doing it
 * 
 * @param options - Generate command options
 * @returns Preview information
 */
export async function previewGenerate(options: GenerateOptions): Promise<{
    skills: string[];
    tools: Tool[];
    project: ProjectAnalysis | null;
}> {
    const { cliOptions, masterPath } = options;

    // Analyze project
    const analysis = await analyzeProject(cliOptions.project);

    // List available skills
    const availableSkills = await listAvailableSkills(masterPath);
    const skillsToProcess = cliOptions.skills.length > 0
        ? cliOptions.skills.filter(s => availableSkills.includes(s))
        : availableSkills;

    return {
        skills: skillsToProcess,
        tools: cliOptions.tools,
        project: analysis,
    };
}
