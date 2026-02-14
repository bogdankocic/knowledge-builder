/**
 * Skill Loader Module - Barrel Export
 *
 * Exports all skill loading functionality including:
 * - Frontmatter parsing
 * - Reference loading
 * - Script scanning
 */
export { parseFrontmatter, extractBody } from './frontmatter.js';
export { loadReferences, listReferences, loadReference } from './references.js';
export { scanScripts, hasScripts, countScripts } from './scripts.js';
//# sourceMappingURL=index.js.map