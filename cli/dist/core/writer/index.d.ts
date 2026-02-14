/**
 * Writer module barrel export
 *
 * Exports all writer-related functions and types for writing
 * transformed skills to target directories.
 */
export { ensureDirectory, ensureDirectories, ensureParentDirectory, directoryExists, DirectoryError, type DirectoryErrorType } from './directory.js';
export { backupFile, backupFiles, fileExists, generateBackupPath, getLatestBackup } from './backup.js';
export { previewWrite, previewWrites, previewScriptCopies, formatPreviewResult, type PreviewFile, type PreviewResult, type ScriptPreviewResult } from './dry-run.js';
export { copyScript, copyScripts, copyScriptsToMany, readScriptContent, loadScriptContents, type CopyOptions, type CopyResultFile, type CopyResult } from './copy.js';
//# sourceMappingURL=index.d.ts.map