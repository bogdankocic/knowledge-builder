/**
 * Progress Reporter
 *
 * Simple console-based progress output using native console.log.
 * No external libraries - uses Unicode symbols for visual indicators.
 */
/**
 * Progress indicators using Unicode symbols
 */
const INDICATORS = {
    start: '→',
    complete: '✓',
    fail: '✗',
    bullet: '•',
};
/**
 * Global progress state (singleton pattern for simplicity)
 */
const state = {
    active: false,
    message: '',
    startTime: null,
};
/**
 * Start a new progress step
 * Displays an arrow indicator with the message
 *
 * @param message - The progress message to display
 *
 * @example
 * ```typescript
 * startProgress('Analyzing project...');
 * // Output: → Analyzing project...
 * ```
 */
export function startProgress(message) {
    state.active = true;
    state.message = message;
    state.startTime = Date.now();
    console.log(`${INDICATORS.start} ${message}`);
}
/**
 * Update the current progress message
 * Displays a bullet indicator with the updated message
 *
 * @param message - The updated progress message
 *
 * @example
 * ```typescript
 * startProgress('Loading skills...');
 * updateProgress('Loading skills from master/...');
 * // Output:
 * // → Loading skills...
 * // • Loading skills from master/...
 * ```
 */
export function updateProgress(message) {
    state.message = message;
    console.log(`${INDICATORS.bullet} ${message}`);
}
/**
 * Complete the current progress step
 * Displays a checkmark with an optional completion message
 *
 * @param message - Optional completion message (uses current message if not provided)
 *
 * @example
 * ```typescript
 * startProgress('Analyzing project...');
 * completeProgress('Analysis complete');
 * // Output:
 * // → Analyzing project...
 * // ✓ Analysis complete
 * ```
 */
export function completeProgress(message) {
    const displayMessage = message || state.message;
    const duration = state.startTime ? formatDuration(Date.now() - state.startTime) : null;
    const durationText = duration ? ` (${duration})` : '';
    console.log(`${INDICATORS.complete} ${displayMessage}${durationText}`);
    state.active = false;
    state.message = '';
    state.startTime = null;
}
/**
 * Mark the current progress step as failed
 * Displays an X indicator with the failure message
 *
 * @param message - The failure message to display
 *
 * @example
 * ```typescript
 * startProgress('Loading skills...');
 * failProgress('No skills found in master/ directory');
 * // Output:
 * // → Loading skills...
 * // ✗ No skills found in master/ directory
 * ```
 */
export function failProgress(message) {
    console.log(`${INDICATORS.fail} ${message}`);
    state.active = false;
    state.message = '';
    state.startTime = null;
}
/**
 * Display a sub-item under the current progress
 * Uses bullet indicator for hierarchical output
 *
 * @param message - The sub-item message
 *
 * @example
 * ```typescript
 * startProgress('Transforming skills for cursor...');
 * subProgress('Transformed: testing');
 * subProgress('Transformed: code-review');
 * completeProgress('All skills transformed');
 * // Output:
 * // → Transforming skills for cursor...
 * // • Transformed: testing
 * // • Transformed: code-review
 * // ✓ All skills transformed
 * ```
 */
export function subProgress(message) {
    console.log(`  ${INDICATORS.bullet} ${message}`);
}
/**
 * Display a successful sub-item
 * Uses checkmark indicator for completed items
 *
 * @param message - The success message
 *
 * @example
 * ```typescript
 * startProgress('Writing to .cursor/rules/...');
 * successProgress('Wrote: .cursor/rules/testing.md');
 * successProgress('Wrote: .cursor/rules/code-review.md');
 * completeProgress();
 * ```
 */
export function successProgress(message) {
    console.log(`  ${INDICATORS.complete} ${message}`);
}
/**
 * Display a failed sub-item
 * Uses X indicator for failed items
 *
 * @param message - The failure message
 */
export function failSubProgress(message) {
    console.log(`  ${INDICATORS.fail} ${message}`);
}
/**
 * Display a section header
 * Creates visual separation between major steps
 *
 * @param title - The section title
 */
export function sectionHeader(title) {
    console.log(`\n${INDICATORS.start} ${title}`);
}
/**
 * Display a separator line
 * Used for visual grouping in output
 *
 * @param char - Character to use for the line (default: '═')
 * @param length - Length of the line (default: 43)
 */
export function separator(char = '═', length = 43) {
    console.log(char.repeat(length));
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
 * Check if progress is currently active
 *
 * @returns True if a progress step is active
 */
export function isProgressActive() {
    return state.active;
}
/**
 * Get the current progress message
 *
 * @returns Current message or empty string if not active
 */
export function getCurrentMessage() {
    return state.message;
}
/**
 * Get elapsed time for current progress
 *
 * @returns Elapsed time in ms or null if not active
 */
export function getElapsedTime() {
    if (!state.active || !state.startTime) {
        return null;
    }
    return Date.now() - state.startTime;
}
//# sourceMappingURL=progress.js.map