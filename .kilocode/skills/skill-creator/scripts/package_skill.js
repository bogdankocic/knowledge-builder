#!/usr/bin/env node
/*
Skill Packager - Creates a distributable.skill file of a skill folder

Usage:
    node package_skill.js < path / to / skill - folder > [output - directory]

Example:
    node package_skill.js skills / public / my - skill
    node package_skill.js skills / public / my - skill./ dist
*/

const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const archiver = require("archiver");
const { validateSkill } = require("./quick_validate");

const listFiles = async (dirPath) => {
    const entries = await fsp.readdir(dirPath, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await listFiles(fullPath)));
        } else if (entry.isFile()) {
            files.push(fullPath);
        }
    }
    return files;
};

const packageSkill = async (skillPath, outputDir = null) => {
    // Package a skill folder into a .skill file.
    //
    // Args:
    //   skillPath: Path to the skill folder
    //   outputDir: Optional output directory for the .skill file (defaults to current directory)
    //
    // Returns:
    //   Path to the created .skill file, or null if error
    const resolvedSkillPath = path.resolve(skillPath);

    // Validate skill folder exists
    if (!fs.existsSync(resolvedSkillPath)) {
        console.log(`❌ Error: Skill folder not found: ${resolvedSkillPath}`);
        return null;
    }

    if (!fs.statSync(resolvedSkillPath).isDirectory()) {
        console.log(`❌ Error: Path is not a directory: ${resolvedSkillPath}`);
        return null;
    }

    // Validate SKILL.md exists
    const skillMd = path.join(resolvedSkillPath, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
        console.log(`❌ Error: SKILL.md not found in ${resolvedSkillPath}`);
        return null;
    }

    // Run validation before packaging
    console.log("🔍 Validating skill...");
    const [valid, message] = validateSkill(resolvedSkillPath);
    if (!valid) {
        console.log(`❌ Validation failed: ${message}`);
        console.log("   Please fix the validation errors before packaging.");
        return null;
    }
    console.log(`✅ ${message}\n`);

    // Determine output location
    const skillName = path.basename(resolvedSkillPath);
    let outputPath;
    if (outputDir) {
        outputPath = path.resolve(outputDir);
        await fsp.mkdir(outputPath, { recursive: true });
    } else {
        outputPath = process.cwd();
    }

    const skillFilename = path.join(outputPath, `${skillName}.skill`);

    // Create the .skill file (zip format)
    try {
        await new Promise(async (resolve, reject) => {
            const outputStream = fs.createWriteStream(skillFilename);
            const archive = archiver("zip", { zlib: { level: 9 } });

            outputStream.on("close", resolve);
            archive.on("warning", (error) => {
                if (error.code === "ENOENT") {
                    console.log(`⚠️ Warning: ${error.message}`);
                } else {
                    reject(error);
                }
            });
            archive.on("error", reject);

            archive.pipe(outputStream);

            const files = await listFiles(resolvedSkillPath);
            const parentDir = path.dirname(resolvedSkillPath);
            for (const filePath of files) {
                const arcname = path.relative(parentDir, filePath);
                archive.file(filePath, { name: arcname });
                console.log(`  Added: ${arcname}`);
            }

            await archive.finalize();
        });

        console.log(`\n✅ Successfully packaged skill to: ${skillFilename}`);
        return skillFilename;
    } catch (error) {
        console.log(`❌ Error creating .skill file: ${error}`);
        return null;
    }
};

const main = async () => {
    if (process.argv.length < 3) {
        console.log("Usage: node package_skill.js <path/to/skill-folder> [output-directory]");
        console.log("\nExample:");
        console.log("  node package_skill.js skills/public/my-skill");
        console.log("  node package_skill.js skills/public/my-skill ./dist");
        process.exit(1);
    }

    const skillPath = process.argv[2];
    const outputDir = process.argv.length > 3 ? process.argv[3] : null;

    console.log(`📦 Packaging skill: ${skillPath}`);
    if (outputDir) {
        console.log(`   Output directory: ${outputDir}`);
    }
    console.log();

    const result = await packageSkill(skillPath, outputDir);
    process.exit(result ? 0 : 1);
};

if (require.main === module) {
    void main();
}
