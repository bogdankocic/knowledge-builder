/**
 * Core module barrel export
 *
 * Exports all type definitions and type guards for use throughout
 * the Knowledge Builder CLI application.
 */
// Type guards
export { isTool, isAIProviderName, isFileNamingConvention, isVariableNamingConvention, isComponentNamingConvention, isNamingConventions, isTechStack, isProjectStructure, isExistingConfig, isProjectConventions, isProjectAnalysis, isReference, isScript, isGenericSkill, isTransformedSkill, isCLIOptions, isCompletionOptions } from './types.js';
// Analyzer functions
export { analyzeProject, detectTechStack, detectStructure, detectStructurePattern, detectConventions, detectNamingConventions, detectExistingConfig, getConfiguredTools, } from './analyzer.js';
// Skill loader functions
export { loadSkill, loadAllSkills, listAvailableSkills, skillExists, loadSkillMetadata } from './skill-loader.js';
// Skill loader sub-modules (for advanced usage)
export { parseFrontmatter, extractBody, loadReferences, listReferences, loadReference, scanScripts, hasScripts, countScripts } from './skill-loader/index.js';
// Transformer functions
export { transformSkill, transformSkillWithChunks, transformSkills, canTransform, getValidTargetTools, buildTransformationPrompt, TRANSFORMATION_SYSTEM_PROMPT, } from './transformer.js';
// Writer functions
export { writeOutput, writeSkill, writeSkills, previewWriteOnly, canWrite, DEFAULT_WRITE_OPTIONS, } from './writer.js';
// Writer sub-modules (for advanced usage)
export { 
// Directory utilities
ensureDirectory, ensureDirectories, ensureParentDirectory, directoryExists, DirectoryError, 
// Backup utilities
backupFile, backupFiles, fileExists, generateBackupPath, getLatestBackup, 
// Dry run utilities
previewWrite, previewWrites, previewScriptCopies, formatPreviewResult, 
// Copy utilities
copyScript, copyScripts, copyScriptsToMany, readScriptContent, loadScriptContents, } from './writer/index.js';
//# sourceMappingURL=index.js.map