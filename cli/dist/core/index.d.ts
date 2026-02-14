/**
 * Core module barrel export
 *
 * Exports all type definitions and type guards for use throughout
 * the Knowledge Builder CLI application.
 */
export type { Tool, FileNamingConvention, VariableNamingConvention, ComponentNamingConvention, NamingConventions, TechStack, ProjectStructure, ProjectConventions, ExistingConfig, ProjectAnalysis, Reference, Script, GenericSkill, TransformedSkill, CompletionOptions, AIProvider, AIProviderName, CLIOptions } from './types.js';
export { isTool, isAIProviderName, isFileNamingConvention, isVariableNamingConvention, isComponentNamingConvention, isNamingConventions, isTechStack, isProjectStructure, isExistingConfig, isProjectConventions, isProjectAnalysis, isReference, isScript, isGenericSkill, isTransformedSkill, isCLIOptions, isCompletionOptions } from './types.js';
export { analyzeProject, detectTechStack, detectStructure, detectStructurePattern, detectConventions, detectNamingConventions, detectExistingConfig, getConfiguredTools, } from './analyzer.js';
export { loadSkill, loadAllSkills, listAvailableSkills, skillExists, loadSkillMetadata } from './skill-loader.js';
export { parseFrontmatter, extractBody, loadReferences, listReferences, loadReference, scanScripts, hasScripts, countScripts, type ParsedFrontmatter, type ParseResult } from './skill-loader/index.js';
export { transformSkill, transformSkillWithChunks, transformSkills, canTransform, getValidTargetTools, buildTransformationPrompt, TRANSFORMATION_SYSTEM_PROMPT, } from './transformer.js';
export type { TransformOptions, StreamingTransformResult, PromptBuilderOptions, } from './transformer/index.js';
export { writeOutput, writeSkill, writeSkills, previewWriteOnly, canWrite, DEFAULT_WRITE_OPTIONS, } from './writer.js';
export type { WriteOptions, WriteError, WriteResult, SkillWriteResult, } from './writer.js';
export { ensureDirectory, ensureDirectories, ensureParentDirectory, directoryExists, DirectoryError, backupFile, backupFiles, fileExists, generateBackupPath, getLatestBackup, previewWrite, previewWrites, previewScriptCopies, formatPreviewResult, copyScript, copyScripts, copyScriptsToMany, readScriptContent, loadScriptContents, type DirectoryErrorType, type PreviewFile, type PreviewResult, type ScriptPreviewResult, type CopyOptions, type CopyResultFile, type CopyResult, } from './writer/index.js';
//# sourceMappingURL=index.d.ts.map