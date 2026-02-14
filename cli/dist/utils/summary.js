/**
 * Summary Reporter
 *
 * Generates execution summary reports for CLI output.
 * Provides detailed statistics on skill processing results.
 */
/**
 * Calculate aggregated statistics from execution results
 *
 * @param results - Array of execution results
 * @returns Aggregated statistics
 */
export function calculateStats(results) {
    const uniqueSkills = new Set(results.map(r => r.skillName));
    const uniqueTools = new Set(results.map(r => r.tool));
    const failedResults = results.filter(r => !r.success);
    return {
        totalSkills: uniqueSkills.size,
        successfulSkills: uniqueSkills.size - new Set(failedResults.map(r => r.skillName)).size,
        failedSkills: new Set(failedResults.map(r => r.skillName)).size,
        toolsUsed: Array.from(uniqueTools),
        totalFilesWritten: results.reduce((sum, r) => sum + r.filesWritten, 0),
        totalFilesSkipped: results.reduce((sum, r) => sum + r.filesSkipped, 0),
        totalDuration: results.reduce((sum, r) => sum + r.duration, 0),
        errorCount: failedResults.length,
        warningCount: results.filter(r => r.filesSkipped > 0).length,
    };
}
/**
 * Format duration in milliseconds to human-readable string
 *
 * @param ms - Duration in milliseconds
 * @returns Formatted duration string
 */
function formatDuration(ms) {
    if (ms < 1000) {
        return `${ms}ms`;
    }
    const seconds = ms / 1000;
    if (seconds < 60) {
        return `${seconds.toFixed(1)}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds.toFixed(0)}s`;
}
/**
 * Generate a summary string from execution results
 *
 * @param results - Array of execution results
 * @param options - Summary generation options
 * @returns Formatted summary string
 *
 * @example
 * ```typescript
 * const results = [
 *   { skillName: 'testing', tool: 'cursor', success: true, filesWritten: 1, filesSkipped: 0, duration: 150 },
 *   { skillName: 'code-review', tool: 'cursor', success: true, filesWritten: 1, filesSkipped: 0, duration: 120 },
 * ];
 *
 * console.log(generateSummary(results));
 * // Output:
 * // ═══════════════════════════════════════════
 * // SUMMARY
 * // ═══════════════════════════════════════════
 * // Skills processed: 2
 * // Tools targeted: cursor
 * // Files written: 2
 * // Duration: 0.3s
 * //
 * // ✓ All skills generated successfully!
 * ```
 */
export function generateSummary(results, options = {}) {
    const stats = calculateStats(results);
    const lines = [];
    const separator = '═'.repeat(43);
    const title = options.title || 'SUMMARY';
    // Header
    lines.push(separator);
    lines.push(title);
    lines.push(separator);
    // Project path if provided
    if (options.projectPath) {
        lines.push(`Project: ${options.projectPath}`);
    }
    // Skills processed
    lines.push(`Skills processed: ${stats.totalSkills}`);
    // Tools targeted
    lines.push(`Tools targeted: ${stats.toolsUsed.join(', ')}`);
    // Files written
    lines.push(`Files written: ${stats.totalFilesWritten}`);
    // Files skipped (if any)
    if (stats.totalFilesSkipped > 0) {
        lines.push(`Files skipped: ${stats.totalFilesSkipped}`);
    }
    // Duration
    if (options.showTiming !== false) {
        lines.push(`Duration: ${formatDuration(stats.totalDuration)}`);
    }
    // Errors and warnings
    if (stats.errorCount > 0 || stats.warningCount > 0) {
        lines.push('');
        if (stats.errorCount > 0) {
            lines.push(`Errors: ${stats.errorCount}`);
        }
        if (stats.warningCount > 0) {
            lines.push(`Warnings: ${stats.warningCount}`);
        }
    }
    // Final status
    lines.push('');
    if (stats.failedSkills === 0) {
        lines.push('✓ All skills generated successfully!');
    }
    else if (stats.successfulSkills === 0) {
        lines.push('✗ All skills failed to generate');
    }
    else {
        lines.push(`⚠ Partial success: ${stats.successfulSkills}/${stats.totalSkills} skills generated`);
    }
    return lines.join('\n');
}
/**
 * Generate a detailed breakdown per skill
 *
 * @param results - Array of execution results
 * @returns Formatted detailed breakdown string
 */
export function generateDetailedBreakdown(results) {
    const lines = [];
    const groupedBySkill = new Map();
    // Group results by skill name
    for (const result of results) {
        const existing = groupedBySkill.get(result.skillName) || [];
        existing.push(result);
        groupedBySkill.set(result.skillName, existing);
    }
    lines.push('Detailed Breakdown:');
    lines.push('─'.repeat(43));
    for (const [skillName, skillResults] of groupedBySkill) {
        const successCount = skillResults.filter(r => r.success).length;
        const totalCount = skillResults.length;
        const status = successCount === totalCount ? '✓' :
            successCount === 0 ? '✗' : '⚠';
        lines.push(`\n${status} ${skillName}`);
        for (const result of skillResults) {
            const toolStatus = result.success ? '  ✓' : '  ✗';
            const duration = formatDuration(result.duration);
            const files = `${result.filesWritten} file${result.filesWritten !== 1 ? 's' : ''}`;
            lines.push(`${toolStatus} ${result.tool}: ${files} (${duration})`);
            if (result.error) {
                lines.push(`     Error: ${result.error}`);
            }
            if (result.filesSkipped > 0) {
                lines.push(`     Skipped: ${result.filesSkipped} file${result.filesSkipped !== 1 ? 's' : ''}`);
            }
        }
    }
    return lines.join('\n');
}
/**
 * Generate a compact one-line summary
 *
 * @param results - Array of execution results
 * @returns One-line summary string
 */
export function generateCompactSummary(results) {
    const stats = calculateStats(results);
    const duration = formatDuration(stats.totalDuration);
    if (stats.failedSkills === 0) {
        return `✓ ${stats.totalSkills} skills → ${stats.toolsUsed.join(', ')} (${stats.totalFilesWritten} files, ${duration})`;
    }
    return `⚠ ${stats.successfulSkills}/${stats.totalSkills} skills → ${stats.toolsUsed.join(', ')} (${stats.totalFilesWritten} files, ${duration}, ${stats.errorCount} errors)`;
}
/**
 * Print summary to console
 *
 * @param results - Array of execution results
 * @param options - Summary generation options
 */
export function printSummary(results, options = {}) {
    console.log(generateSummary(results, options));
    if (options.detailed && results.length > 0) {
        console.log();
        console.log(generateDetailedBreakdown(results));
    }
}
/**
 * Create an empty execution result
 *
 * @param skillName - Name of the skill
 * @param tool - Target tool
 * @returns Empty execution result
 */
export function createEmptyResult(skillName, tool) {
    return {
        skillName,
        tool,
        success: false,
        filesWritten: 0,
        filesSkipped: 0,
        duration: 0,
    };
}
/**
 * Create a successful execution result
 *
 * @param skillName - Name of the skill
 * @param tool - Target tool
 * @param filesWritten - Number of files written
 * @param duration - Processing duration in ms
 * @returns Successful execution result
 */
export function createSuccessResult(skillName, tool, filesWritten, duration) {
    return {
        skillName,
        tool,
        success: true,
        filesWritten,
        filesSkipped: 0,
        duration,
    };
}
/**
 * Create a failed execution result
 *
 * @param skillName - Name of the skill
 * @param tool - Target tool
 * @param error - Error message
 * @param duration - Processing duration in ms
 * @returns Failed execution result
 */
export function createFailedResult(skillName, tool, error, duration = 0) {
    return {
        skillName,
        tool,
        success: false,
        filesWritten: 0,
        filesSkipped: 0,
        duration,
        error,
    };
}
//# sourceMappingURL=summary.js.map