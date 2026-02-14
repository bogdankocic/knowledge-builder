/**
 * Interactive Mode Handler
 * 
 * Handles the --interactive flag using native readline for prompts.
 * No external prompt libraries (inquirer, prompts, etc.)
 */

import * as readline from 'readline';
import type { CLIOptions, Tool, AIProviderName } from '../../core/index.js';
import { listAvailableSkills } from '../../core/index.js';
import { getSupportedTools } from '../../formatters/index.js';
import { getAvailableProviders, hasApiKey } from '../../providers/index.js';
import { info, success, warn, error, newline, header } from '../../utils/logger.js';
import { CLIError, ExitCode } from '../errors.js';

/**
 * User selections from interactive prompts
 */
export interface InteractiveSelections {
    /** Selected skills to generate */
    skills: string[];
    /** Selected tools to target */
    tools: Tool[];
    /** Selected AI provider */
    provider: AIProviderName;
    /** Additional context provided by user */
    context: string | null;
    /** Whether to use dry-run mode */
    dryRun: boolean;
    /** Whether to update existing files */
    update: boolean;
}

/**
 * Create a readline interface for user input
 */
function createReadlineInterface(): readline.ReadLine {
    return readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });
}

/**
 * Prompt the user for input
 * 
 * @param rl - Readline interface
 * @param question - Question to ask
 * @returns User's answer
 */
function prompt(rl: readline.ReadLine, question: string): Promise<string> {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer.trim());
        });
    });
}

/**
 * Prompt for a yes/no confirmation
 * 
 * @param rl - Readline interface
 * @param question - Question to ask
 * @param defaultYes - Whether to default to yes
 * @returns True if user confirms
 */
async function promptConfirm(
    rl: readline.ReadLine,
    question: string,
    defaultYes: boolean = false
): Promise<boolean> {
    const defaultHint = defaultYes ? '[Y/n]' : '[y/N]';
    const answer = await prompt(rl, `${question} ${defaultHint}: `);

    if (answer === '') {
        return defaultYes;
    }

    return answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes';
}

/**
 * Prompt for a selection from a list
 * 
 * @param rl - Readline interface
 * @param question - Question to ask
 * @param options - Available options
 * @param allowMultiple - Whether to allow multiple selections
 * @param allowAll - Whether to allow "all" selection
 * @returns Selected option(s)
 */
async function promptSelect(
    rl: readline.ReadLine,
    question: string,
    options: string[],
    allowMultiple: boolean = false,
    allowAll: boolean = false
): Promise<string[]> {
    newline();
    info(question);

    // Display options
    for (let i = 0; i < options.length; i++) {
        console.log(`  ${i + 1}. ${options[i]}`);
    }

    if (allowAll) {
        console.log(`  0. All of the above`);
    }

    newline();

    const hint = allowMultiple
        ? 'Enter numbers separated by commas (e.g., 1,3,4)'
        : 'Enter a number';

    const answer = await prompt(rl, `Selection ${allowAll ? '(0 for all, ' : '('}${hint}): `);

    // Handle "all" selection
    if (allowAll && answer === '0') {
        return options;
    }

    // Parse selection
    const selections: string[] = [];
    const indices = answer.split(',')
        .map(s => parseInt(s.trim(), 10))
        .filter(n => !isNaN(n) && n >= 1 && n <= options.length);

    for (const index of indices) {
        const option = options[index - 1];
        if (option && !selections.includes(option)) {
            selections.push(option);
        }
    }

    return selections;
}

/**
 * Prompt for multi-select with checkboxes (simulated)
 * 
 * @param rl - Readline interface
 * @param question - Question to ask
 * @param options - Available options
 * @param defaults - Default selected options
 * @returns Selected options
 */
async function promptMultiSelect(
    rl: readline.ReadLine,
    question: string,
    options: string[],
    defaults: string[] = []
): Promise<string[]> {
    newline();
    info(question);

    // Display options with selection state
    const selected = new Set(defaults);

    for (let i = 0; i < options.length; i++) {
        const option = options[i];
        if (option) {
            const marker = selected.has(option) ? '[x]' : '[ ]';
            console.log(`  ${marker} ${i + 1}. ${option}`);
        }
    }

    newline();
    info('Enter numbers to toggle selection, or press Enter to confirm');

    // Allow toggling until confirmed
    let currentAnswer = await prompt(rl, 'Selection (or Enter to finish): ');

    while (currentAnswer !== '') {
        const indices = currentAnswer.split(',')
            .map(s => parseInt(s.trim(), 10))
            .filter(n => !isNaN(n) && n >= 1 && n <= options.length);

        for (const index of indices) {
            const option = options[index - 1];
            if (option) {
                if (selected.has(option)) {
                    selected.delete(option);
                } else {
                    selected.add(option);
                }
            }
        }

        // Redisplay options
        readline.moveCursor(process.stdout, 0, -options.length - 3);
        readline.clearScreenDown(process.stdout);

        for (let i = 0; i < options.length; i++) {
            const option = options[i];
            if (option) {
                const marker = selected.has(option) ? '[x]' : '[ ]';
                console.log(`  ${marker} ${i + 1}. ${option}`);
            }
        }

        newline();
        info('Enter numbers to toggle selection, or press Enter to confirm');
        currentAnswer = await prompt(rl, 'Selection (or Enter to finish): ');
    }

    return Array.from(selected);
}

/**
 * Run interactive mode to collect user selections
 * 
 * @param cliOptions - Initial CLI options
 * @param masterPath - Path to master skills directory
 * @returns Interactive selections
 */
export async function runInteractive(
    cliOptions: CLIOptions,
    masterPath: string
): Promise<InteractiveSelections> {
    const rl = createReadlineInterface();

    try {
        header('Interactive Mode');
        newline();
        info('Welcome! Let me help you configure the skill generation.');
        newline();

        // Step 1: Select skills
        const availableSkills = await listAvailableSkills(masterPath);

        if (availableSkills.length === 0) {
            throw new CLIError(
                'No skills found in master directory',
                ExitCode.FileNotFoundError,
                { hint: `Check that ${masterPath}/skills/ contains skill directories with SKILL.md files` }
            );
        }

        const selectedSkills = await promptSelect(
            rl,
            'Which skills would you like to generate?',
            availableSkills,
            true,
            true
        );

        if (selectedSkills.length === 0) {
            warn('No skills selected. Exiting.');
            throw new CLIError(
                'No skills selected',
                ExitCode.InvalidArgs,
                { hint: 'Please select at least one skill to generate' }
            );
        }

        success(`Selected ${selectedSkills.length} skill(s): ${selectedSkills.join(', ')}`);

        // Step 2: Select tools
        newline();
        const supportedTools = getSupportedTools();

        const selectedTools = await promptSelect(
            rl,
            'Which tools would you like to target?',
            supportedTools,
            true,
            true
        );

        if (selectedTools.length === 0) {
            warn('No tools selected. Exiting.');
            throw new CLIError(
                'No tools selected',
                ExitCode.InvalidArgs,
                { hint: 'Please select at least one tool to target' }
            );
        }

        success(`Selected ${selectedTools.length} tool(s): ${selectedTools.join(', ')}`);

        // Step 3: Select AI provider
        newline();
        const availableProviders = getAvailableProviders();
        const providersWithKeys = availableProviders.filter(p => hasApiKey(p));

        if (providersWithKeys.length === 0 && !cliOptions.dryRun) {
            warn('No API keys found. You will need to set one before generation.');
            info('Set OPENAI_API_KEY, ANTHROPIC_API_KEY, or GOOGLE_API_KEY');
        }

        const providerOptions = availableProviders.map(p => {
            const hasKey = hasApiKey(p);
            return `${p}${hasKey ? ' (API key found)' : ' (no API key)'}`;
        });

        const selectedProviderRaw = await promptSelect(
            rl,
            'Which AI provider would you like to use?',
            providerOptions,
            false,
            false
        );

        const selectedProvider = selectedProviderRaw[0]?.split(' ')[0] as AIProviderName;

        if (!selectedProvider) {
            throw new CLIError(
                'No provider selected',
                ExitCode.InvalidArgs,
                { hint: 'Please select an AI provider' }
            );
        }

        success(`Selected provider: ${selectedProvider}`);

        // Step 4: Additional context
        newline();
        const addContext = await promptConfirm(
            rl,
            'Would you like to add any additional context for the AI?',
            false
        );

        let context: string | null = null;
        if (addContext) {
            context = await prompt(rl, 'Enter additional context: ');
            if (context) {
                success(`Context: ${context}`);
            }
        }

        // Step 5: Options
        newline();
        header('Options');

        const dryRun = await promptConfirm(
            rl,
            'Dry-run mode (preview without writing files)?',
            cliOptions.dryRun
        );

        const update = await promptConfirm(
            rl,
            'Update mode (backup and overwrite existing files)?',
            cliOptions.update
        );

        // Summary
        newline();
        header('Summary');
        newline();
        console.log(`  Skills:     ${selectedSkills.join(', ')}`);
        console.log(`  Tools:      ${selectedTools.join(', ')}`);
        console.log(`  Provider:   ${selectedProvider}`);
        console.log(`  Context:    ${context || '(none)'}`);
        console.log(`  Dry-run:    ${dryRun ? 'Yes' : 'No'}`);
        console.log(`  Update:     ${update ? 'Yes' : 'No'}`);
        newline();

        const confirm = await promptConfirm(
            rl,
            'Proceed with generation?',
            true
        );

        if (!confirm) {
            throw new CLIError(
                'Generation cancelled by user',
                ExitCode.Success // Not an error, just cancelled
            );
        }

        return {
            skills: selectedSkills,
            tools: selectedTools as Tool[],
            provider: selectedProvider,
            context,
            dryRun,
            update,
        };

    } finally {
        rl.close();
    }
}

/**
 * Merge interactive selections with CLI options
 * 
 * @param cliOptions - Original CLI options
 * @param selections - Interactive selections
 * @returns Merged CLI options
 */
export function mergeSelections(
    cliOptions: CLIOptions,
    selections: InteractiveSelections
): CLIOptions {
    return {
        ...cliOptions,
        skills: selections.skills,
        tools: selections.tools,
        provider: selections.provider,
        context: selections.context,
        dryRun: selections.dryRun,
        update: selections.update,
    };
}

/**
 * Check if interactive mode should be used
 * 
 * @param cliOptions - CLI options
 * @returns True if interactive mode should be used
 */
export function shouldUseInteractive(cliOptions: CLIOptions): boolean {
    return cliOptions.interactive;
}

/**
 * Run interactive mode and return merged options
 * 
 * @param cliOptions - Original CLI options
 * @param masterPath - Path to master skills directory
 * @returns Merged CLI options with user selections
 */
export async function interactiveMode(
    cliOptions: CLIOptions,
    masterPath: string
): Promise<CLIOptions> {
    const selections = await runInteractive(cliOptions, masterPath);
    return mergeSelections(cliOptions, selections);
}