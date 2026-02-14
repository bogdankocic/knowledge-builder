/**
 * Skill Loader Module - Barrel Export
 * 
 * Exports all skill loading functionality including:
 * - Frontmatter parsing
 * - Reference loading
 * - Script scanning
 */

export {
    parseFrontmatter,
    extractBody,
    type ParsedFrontmatter,
    type ParseResult
} from './frontmatter.js';

export {
    loadReferences,
    listReferences,
    loadReference
} from './references.js';

export {
    scanScripts,
    hasScripts,
    countScripts
} from './scripts.js';
