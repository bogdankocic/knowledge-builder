#!/usr/bin/env node
/*
Workflow Validator - Validates a KiloCode workflow markdown file

Usage:
    node validate_workflow.js <workflow-file.md>

Examples:
    node validate_workflow.js my-workflow.md
    node validate_workflow.js .kilocode/workflows/deploy-production.md
*/

const fs = require("fs");
const path = require("path");

const validateWorkflow = (workflowPath) => {
    const resolvedPath = path.resolve(workflowPath);

    // Check file exists
    if (!fs.existsSync(resolvedPath)) {
        return [false, `File not found: ${resolvedPath}`];
    }

    // Check it's a .md file
    if (!resolvedPath.endsWith(".md")) {
        return [false, "Workflow file must be a .md file"];
    }

    // Read file content
    let content;
    try {
        content = fs.readFileSync(resolvedPath, "utf8");
    } catch (error) {
        return [false, `Error reading file: ${error}`];
    }

    // Check file is not empty
    if (!content.trim()) {
        return [false, "Workflow file is empty"];
    }

    const warnings = [];
    const errors = [];

    // Check for title (first # heading)
    const titleMatch = content.match(/^#\s+(.+)$/m);
    if (!titleMatch) {
        warnings.push("No title found (expected # Title at the start)");
    }

    // Check for numbered steps
    const stepMatches = content.match(/^\d+\.\s+.+$/gm);
    if (!stepMatches || stepMatches.length === 0) {
        warnings.push("No numbered steps found (expected '1. Step description' format)");
    } else {
        // Check step numbering is sequential
        const stepNumbers = stepMatches.map(m => parseInt(m.match(/^(\d+)\./)[1]));
        for (let i = 0; i < stepNumbers.length; i++) {
            if (stepNumbers[i] !== i + 1) {
                errors.push(`Step numbering is not sequential: expected ${i + 1}, found ${stepNumbers[i]}`);
            }
        }
    }

    // Check for tool usage suggestions
    const toolPatterns = [
        { pattern: /`read_file`/g, name: "read_file" },
        { pattern: /`write_file`/g, name: "write_file" },
        { pattern: /`execute_command`/g, name: "execute_command" },
        { pattern: /`search_files`/g, name: "search_files" },
        { pattern: /`ask_followup_question`/g, name: "ask_followup_question" },
        { pattern: /`list_files`/g, name: "list_files" },
        { pattern: /`delete_file`/g, name: "delete_file" },
        { pattern: /`new_task`/g, name: "new_task" },
    ];

    const foundTools = [];
    for (const { pattern, name } of toolPatterns) {
        if (pattern.test(content)) {
            foundTools.push(name);
        }
    }

    // Check for parameters section
    if (!content.toLowerCase().includes("parameter") && !content.toLowerCase().includes("ask if not provided")) {
        warnings.push("No parameters section found - consider adding if the workflow needs user input");
    }

    // Check for error handling
    if (!content.toLowerCase().includes("if") && !content.toLowerCase().includes("fail")) {
        warnings.push("No error handling found - consider adding 'If X fails' instructions");
    }

    // Report results
    let message = "";

    if (errors.length > 0) {
        message = `❌ Validation failed:\n${errors.map(e => `  - ${e}`).join("\n")}`;
        return [false, message];
    }

    message = `✅ Workflow is valid!\n`;
    message += `   File: ${path.basename(resolvedPath)}\n`;
    message += `   Title: ${titleMatch ? titleMatch[1] : "(none)"}\n`;
    message += `   Steps: ${stepMatches ? stepMatches.length : 0}\n`;
    message += `   Tools referenced: ${foundTools.length > 0 ? foundTools.join(", ") : "none"}`;

    if (warnings.length > 0) {
        message += `\n\n⚠️  Warnings:\n${warnings.map(w => `  - ${w}`).join("\n")}`;
    }

    return [true, message];
};

if (require.main === module) {
    if (process.argv.length !== 3) {
        console.log("Usage: node validate_workflow.js <workflow-file.md>");
        console.log("\nExamples:");
        console.log("  node validate_workflow.js my-workflow.md");
        console.log("  node validate_workflow.js .kilocode/workflows/deploy-production.md");
        process.exit(1);
    }

    const [valid, message] = validateWorkflow(process.argv[2]);
    console.log(message);
    process.exit(valid ? 0 : 1);
}

module.exports = {
    validateWorkflow,
};
