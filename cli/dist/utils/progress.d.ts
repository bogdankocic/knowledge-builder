/**
 * Progress Reporter
 *
 * Simple console-based progress output using native console.log.
 * No external libraries - uses Unicode symbols for visual indicators.
 */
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
export declare function startProgress(message: string): void;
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
export declare function updateProgress(message: string): void;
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
export declare function completeProgress(message?: string): void;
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
export declare function failProgress(message: string): void;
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
export declare function subProgress(message: string): void;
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
export declare function successProgress(message: string): void;
/**
 * Display a failed sub-item
 * Uses X indicator for failed items
 *
 * @param message - The failure message
 */
export declare function failSubProgress(message: string): void;
/**
 * Display a section header
 * Creates visual separation between major steps
 *
 * @param title - The section title
 */
export declare function sectionHeader(title: string): void;
/**
 * Display a separator line
 * Used for visual grouping in output
 *
 * @param char - Character to use for the line (default: '═')
 * @param length - Length of the line (default: 43)
 */
export declare function separator(char?: string, length?: number): void;
/**
 * Check if progress is currently active
 *
 * @returns True if a progress step is active
 */
export declare function isProgressActive(): boolean;
/**
 * Get the current progress message
 *
 * @returns Current message or empty string if not active
 */
export declare function getCurrentMessage(): string;
/**
 * Get elapsed time for current progress
 *
 * @returns Elapsed time in ms or null if not active
 */
export declare function getElapsedTime(): number | null;
//# sourceMappingURL=progress.d.ts.map