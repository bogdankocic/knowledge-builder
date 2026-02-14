#!/usr/bin/env node
/*
Workflow Initializer - Creates a new KiloCode workflow markdown file

Usage:
    node init_workflow.js <workflow-name> [--path <path>]

Examples:
    node init_workflow.js my-workflow
    node init_workflow.js deploy-production --path .kilocode/workflows
    node init_workflow.js pr-review --path ~/.kilocode/workflows
*/

const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const os = require("os");

const WORKFLOW_TEMPLATE = `# {workflow_title}

You are helping with [task description]. Follow these steps:

1. [First step with specific tool or action]
   - Use \`read_file\` to examine files
   - Use \`execute_command\` to run commands
   - Use \`search_files\` to find patterns
2. [Second step]
3. [Continue with remaining steps]

Parameters needed (ask if not provided):

- [Parameter 1]: [description]
- [Parameter 2]: [description]

## Error Handling

If any step fails:
- Report the error to the user
- Suggest possible solutions
- Ask how to proceed
`;

const formatTemplate = (template, values) =>
    template
        .replace(/\{workflow_name\}/g, values.workflow_name)
        .replace(/\{workflow_title\}/g, values.workflow_title);

const titleCaseWorkflowName = (workflowName) =>
    workflowName
        .split("-")
        .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
        .join(" ");

const getDefaultWorkflowPath = () => {
    // Check for project-level workflows directory first
    const projectWorkflows = path.join(process.cwd(), ".kilocode", "workflows");
    if (fs.existsSync(projectWorkflows)) {
        return projectWorkflows;
    }
    // Fall back to global workflows directory
    return path.join(os.homedir(), ".kilocode", "workflows");
};

const initWorkflow = async (workflowName, customPath = null) => {
    // Determine workflow file path
    const workflowDir = customPath || getDefaultWorkflowPath();
    const workflowFile = path.join(workflowDir, `${workflowName}.md`);

    // Create directory if it doesn't exist
    if (!fs.existsSync(workflowDir)) {
        try {
            await fsp.mkdir(workflowDir, { recursive: true });
            console.log(`✅ Created workflow directory: ${workflowDir}`);
        } catch (error) {
            console.log(`❌ Error creating directory: ${error}`);
            return null;
        }
    }

    // Check if file already exists
    if (fs.existsSync(workflowFile)) {
        console.log(`❌ Error: Workflow file already exists: ${workflowFile}`);
        return null;
    }

    // Create workflow file from template
    const workflowTitle = titleCaseWorkflowName(workflowName);
    const workflowContent = formatTemplate(WORKFLOW_TEMPLATE, {
        workflow_name: workflowName,
        workflow_title: workflowTitle,
    });

    try {
        await fsp.writeFile(workflowFile, workflowContent, "utf8");
        console.log(`✅ Created workflow file: ${workflowFile}`);
    } catch (error) {
        console.log(`❌ Error creating workflow file: ${error}`);
        return null;
    }

    // Print next steps
    console.log(`\n✅ Workflow '${workflowName}' initialized successfully!`);
    console.log("\nNext steps:");
    console.log("1. Edit the workflow file to add your specific steps");
    console.log("2. Replace [task description] with what the workflow does");
    console.log("3. Add your step-by-step instructions");
    console.log("4. Define any parameters the workflow needs");
    console.log(`5. Test it by typing \`/${workflowName}.md\` in Kilo Code chat`);

    return workflowFile;
};

const main = async () => {
    if (process.argv.length < 3) {
        console.log("Usage: node init_workflow.js <workflow-name> [--path <path>]");
        console.log("\nWorkflow name requirements:");
        console.log("  - Kebab-case identifier (e.g., 'my-workflow')");
        console.log("  - Lowercase letters, digits, and hyphens only");
        console.log("  - Will create a .md file with this name");
        console.log("\nOptions:");
        console.log("  --path <path>  Custom path for the workflow file");
        console.log("\nExamples:");
        console.log("  node init_workflow.js my-workflow");
        console.log("  node init_workflow.js deploy-production --path .kilocode/workflows");
        console.log("  node init_workflow.js pr-review --path ~/.kilocode/workflows");
        process.exit(1);
    }

    const workflowName = process.argv[2];

    // Parse --path argument if provided
    let customPath = null;
    const pathIndex = process.argv.indexOf("--path");
    if (pathIndex !== -1 && process.argv.length > pathIndex + 1) {
        customPath = process.argv[pathIndex + 1];
        // Expand ~ to home directory
        if (customPath.startsWith("~")) {
            customPath = path.join(os.homedir(), customPath.slice(1));
        }
    }

    console.log(`🚀 Initializing workflow: ${workflowName}`);
    if (customPath) {
        console.log(`   Location: ${customPath}`);
    } else {
        console.log(`   Location: (default)`);
    }
    console.log();

    const result = await initWorkflow(workflowName, customPath);
    process.exit(result ? 0 : 1);
};

if (require.main === module) {
    void main();
}
