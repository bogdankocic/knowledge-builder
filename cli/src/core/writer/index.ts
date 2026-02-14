/**
 * Writer module barrel export
 * 
 * Exports all writer-related functions and types for writing
 * transformed skills to target directories.
 */

// Directory utilities
export {
    ensureDirectory,
    ensureDirectories,
    ensureParentDirectory,
    directoryExists,
    DirectoryError,
    type DirectoryErrorType
} from './directory.js';

// Backup utilities
export {
    backupFile,
    backupFiles,
    fileExists,
    generateBackupPath,
    getLatestBackup
} from './backup.js';

// Dry run utilities
export {
    previewWrite,
    previewWrites,
    previewScriptCopies,
    formatPreviewResult,
    type PreviewFile,
    type PreviewResult,
    type ScriptPreviewResult
} from './dry-run.js';

// Copy utilities
export {
    copyScript,
    copyScripts,
    copyScriptsToMany,
    readScriptContent,
    loadScriptContents,
    type CopyOptions,
    type CopyResultFile,
    type CopyResult
} from './copy.js';
