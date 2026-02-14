/**
 * Existing Config Detection Module
 * 
 * Detects existing AI coding assistant configurations in the project.
 */

import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { constants } from 'node:fs';
import type { ExistingConfig } from '../index.js';

// ============================================================================
// Config Directory Constants
// ============================================================================

/**
 * AI coding assistant config directories
 */
const CONFIG_DIRS = {
    cursor: '.cursor',
    kilocode: '.kilocode',
    claudeCode: '.claude',
    openclaw: '.openclaw',
    antigravity: '.antigravity',
} as const;

// ============================================================================
// File System Utilities
// ============================================================================

/**
 * Check if a directory exists
 */
async function directoryExists(dirPath: string): Promise<boolean> {
    try {
        await access(dirPath, constants.F_OK);
        return true;
    } catch {
        return false;
    }
}

// ============================================================================
// Config Detection Functions
// ============================================================================

/**
 * Check for Cursor configuration
 * Looks for .cursor/ directory
 */
async function hasCursorConfig(projectPath: string): Promise<boolean> {
    const cursorDir = join(projectPath, CONFIG_DIRS.cursor);
    return directoryExists(cursorDir);
}

/**
 * Check for Kilocode configuration
 * Looks for .kilocode/ directory
 */
async function hasKilocodeConfig(projectPath: string): Promise<boolean> {
    const kilocodeDir = join(projectPath, CONFIG_DIRS.kilocode);
    return directoryExists(kilocodeDir);
}

/**
 * Check for Claude Code configuration
 * Looks for .claude/ directory
 */
async function hasClaudeCodeConfig(projectPath: string): Promise<boolean> {
    const claudeDir = join(projectPath, CONFIG_DIRS.claudeCode);
    return directoryExists(claudeDir);
}

/**
 * Check for OpenClaw configuration
 * Looks for .openclaw/ directory
 */
async function hasOpenClawConfig(projectPath: string): Promise<boolean> {
    const openclawDir = join(projectPath, CONFIG_DIRS.openclaw);
    return directoryExists(openclawDir);
}

/**
 * Check for Antigravity configuration
 * Looks for .antigravity/ directory
 */
async function hasAntigravityConfig(projectPath: string): Promise<boolean> {
    const antigravityDir = join(projectPath, CONFIG_DIRS.antigravity);
    return directoryExists(antigravityDir);
}

// ============================================================================
// Main Detection Function
// ============================================================================

/**
 * Detect existing AI tool configurations
 * 
 * Checks for configuration directories of various AI coding assistants.
 */
export async function detectExistingConfig(projectPath: string): Promise<ExistingConfig> {
    const [
        hasCursor,
        hasKilocode,
        hasClaudeCode,
        hasOpenClaw,
        hasAntigravity,
    ] = await Promise.all([
        hasCursorConfig(projectPath),
        hasKilocodeConfig(projectPath),
        hasClaudeCodeConfig(projectPath),
        hasOpenClawConfig(projectPath),
        hasAntigravityConfig(projectPath),
    ]);

    return {
        hasCursor,
        hasKilocode,
        hasClaudeCode,
        hasOpenClaw,
        hasAntigravity,
    };
}

/**
 * Get list of configured tools
 * 
 * Returns an array of tool names that have existing configurations.
 */
export async function getConfiguredTools(projectPath: string): Promise<string[]> {
    const config = await detectExistingConfig(projectPath);
    const tools: string[] = [];

    if (config.hasCursor) {
        tools.push('cursor');
    }
    if (config.hasKilocode) {
        tools.push('kilocode');
    }
    if (config.hasClaudeCode) {
        tools.push('claude-code');
    }
    if (config.hasOpenClaw) {
        tools.push('openclaw');
    }
    if (config.hasAntigravity) {
        tools.push('antigravity');
    }

    return tools;
}