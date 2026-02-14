#!/usr/bin/env node
/*
Workflow Packager - Creates a distributable archive of workflow files

Note: KiloCode workflows are simple .md files that don't require packaging to work.
This script is useful for sharing/distributing workflows between projects or users.

Usage:
    node package_workflow.js <workflow-file.md> [output-directory]
    node package_workflow.js --all [output-directory]

Examples:
    node package_workflow.js my-workflow.md
    node package_workflow.js my-workflow.md ./dist
    node package_workflow.js --all ./dist
*/

const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const os = require("os");
const zlib = require("zlib");

const getWorkflowsDir = () => {
    const projectWorkflows = path.join(process.cwd(), ".kilocode", "workflows");
    if (fs.existsSync(projectWorkflows)) {
        return projectWorkflows;
    }
    return path.join(os.homedir(), ".kilocode", "workflows");
};

const listWorkflows = async (dir) => {
    const entries = await fsp.readdir(dir, { withFileTypes: true });
    return entries
        .filter(entry => entry.isFile() && entry.name.endsWith(".md"))
        .map(entry => path.join(dir, entry.name));
};

const copyWorkflow = async (workflowPath, outputDir) => {
    const resolvedWorkflowPath = path.resolve(workflowPath);

    if (!fs.existsSync(resolvedWorkflowPath)) {
        console.log(`❌ Error: Workflow file not found: ${resolvedWorkflowPath}`);
        return null;
    }

    if (!resolvedWorkflowPath.endsWith(".md")) {
        console.log(`❌ Error: File must be a .md workflow file`);
        return null;
    }

    // Determine output location
    const workflowName = path.basename(resolvedWorkflowPath);
    let outputPath = outputDir ? path.resolve(outputDir) : process.cwd();

    // Create output directory if needed
    await fsp.mkdir(outputPath, { recursive: true });

    const destPath = path.join(outputPath, workflowName);

    try {
        await fsp.copyFile(resolvedWorkflowPath, destPath);
        console.log(`✅ Copied workflow: ${destPath}`);
        return destPath;
    } catch (error) {
        console.log(`❌ Error copying workflow: ${error}`);
        return null;
    }
};

const copyAllWorkflows = async (outputDir) => {
    const workflowsDir = getWorkflowsDir();

    if (!fs.existsSync(workflowsDir)) {
        console.log(`❌ Error: Workflows directory not found: ${workflowsDir}`);
        return null;
    }

    const workflows = await listWorkflows(workflowsDir);

    if (workflows.length === 0) {
        console.log(`❌ No workflow files found in ${workflowsDir}`);
        return null;
    }

    console.log(`Found ${workflows.length} workflow(s) to copy:\n`);

    let outputPath = outputDir ? path.resolve(outputDir) : process.cwd();
    await fsp.mkdir(outputPath, { recursive: true });

    const copied = [];
    for (const workflow of workflows) {
        const name = path.basename(workflow);
        const destPath = path.join(outputPath, name);
        try {
            await fsp.copyFile(workflow, destPath);
            console.log(`  - ${name}`);
            copied.push(destPath);
        } catch (error) {
            console.log(`  ❌ Failed to copy ${name}: ${error}`);
        }
    }

    console.log(`\n✅ Copied ${copied.length} workflow(s) to: ${outputPath}`);
    return copied;
};

const main = async () => {
    if (process.argv.length < 3) {
        console.log("Usage: node package_workflow.js <workflow-file.md> [output-directory]");
        console.log("       node package_workflow.js --all [output-directory]");
        console.log("\nNote: KiloCode workflows are simple .md files that work without packaging.");
        console.log("This script copies workflow files to a destination for sharing.");
        console.log("\nExamples:");
        console.log("  node package_workflow.js my-workflow.md");
        console.log("  node package_workflow.js my-workflow.md ./dist");
        console.log("  node package_workflow.js --all ./dist");
        process.exit(1);
    }

    const firstArg = process.argv[2];
    const outputDir = process.argv.length > 3 ? process.argv[3] : null;

    console.log("📦 Preparing workflow(s) for distribution...\n");

    let result;
    if (firstArg === "--all") {
        result = await copyAllWorkflows(outputDir);
    } else {
        result = await copyWorkflow(firstArg, outputDir);
    }

    process.exit(result ? 0 : 1);
};

if (require.main === module) {
    void main();
}
