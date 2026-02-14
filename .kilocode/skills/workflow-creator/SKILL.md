---
name: workflow-creator
description: Guide for creating effective KiloCode workflows. Use when users want to create a new workflow (or update an existing workflow) that automates repetitive tasks with step-by-step instructions. Workflows are simple markdown files invoked via /filename.md in the chat.
license: Complete terms in LICENSE.txt
---

# Workflow Creator

This skill provides guidance for creating effective KiloCode workflows.

## About Workflows

Workflows automate repetitive tasks by defining step-by-step instructions for Kilo Code to execute. They are simple markdown files that get invoked by typing `/[workflow-name.md]` in the chat.

### What Workflows Provide

1. **Automated task execution** - Step-by-step procedures that Kilo Code follows
2. **Tool orchestration** - Coordinated use of built-in tools, CLI commands, and integrations
3. **Reusability** - Save and replay common task sequences
4. **Consistency** - Ensure the same process is followed each time

### Workflow Locations

- **Global workflows**: `~/.kilocode/workflows/` (available in all projects)
- **Project workflows**: `[project]/.kilocode/workflows/` (project-specific)

## Core Principles

### Simplicity First

Workflows are just markdown files with instructions. No special structure, frontmatter, or packaging required.

**Default assumption: Write clear instructions that Kilo Code can follow.**

### Leverage Available Tools

Workflows can use:
- **Built-in tools**: `read_file()`, `search_files()`, `execute_command()`, `write_file()`, etc.
- **CLI tools**: `gh`, `docker`, `npm`, `git`, custom scripts
- **MCP integrations**: Slack, databases, APIs
- **Mode switching**: `new_task()` for specialized contexts

### Be Explicit About Parameters

If a workflow needs user input, clearly state what parameters are needed and ask for them.

## Creating a Workflow

### Basic Setup

1. Create a `.md` file with step-by-step instructions
2. Save it in `.kilocode/workflows/` directory
3. Type `/filename.md` to execute

### Workflow Template

```markdown
# [Workflow Name]

You are helping with [task description]. Follow these steps:

1. [First step with specific tool or action]
2. [Second step]
3. [Continue with remaining steps]

Parameters needed (ask if not provided):

- [Parameter 1]: [description]
- [Parameter 2]: [description]
```

### Example: PR Submission Workflow

```markdown
# Submit PR Workflow

You are helping submit a pull request. Follow these steps:

1. First, use `search_files` to check for any TODO comments or console.log statements that shouldn't be committed
2. Run tests using `execute_command` with `npm test` or the appropriate test command
3. If tests pass, stage and commit changes with a descriptive commit message
4. Push the branch and create a pull request using `gh pr create`
5. Use `ask_followup_question` to get the PR title and description from the user

Parameters needed (ask if not provided):

- Branch name
- Reviewers to assign
```

## Common Workflow Patterns

See [references/patterns.md](references/patterns.md) for detailed examples of:

- Release Management
- Project Setup
- Code Review Preparation
- Documentation Generation
- Database Migrations
- Deployment Procedures

## Best Practices

### Write Clear Instructions

❌ Vague:
```markdown
1. Check the code
2. Fix issues
```

✅ Specific:
```markdown
1. Use `search_files` with regex `TODO|FIXME|console\.log` to find issues
2. For each issue found, either fix it or document why it's acceptable
```

### Specify Tools to Use

❌ Generic:
```markdown
1. Run tests
```

✅ Tool-specific:
```markdown
1. Run tests using `execute_command` with `npm test -- --coverage`
2. If tests fail, analyze the output and fix the failing tests
```

### Handle Failure Cases

```markdown
1. Run `npm test`
2. If tests fail:
   - Analyze the failure output
   - Fix the failing tests or code
   - Re-run tests
3. If tests pass, proceed to next step
```

### Ask for Missing Parameters

```markdown
Parameters needed (ask if not provided):

- Branch name: The name for the feature branch
- Reviewers: GitHub usernames to assign as reviewers
```

## Workflow Creation Process

1. **Identify the task** - What repetitive task should be automated?
2. **List the steps** - What actions does Kilo Code need to take?
3. **Identify tools** - Which built-in tools, CLI commands, or integrations are needed?
4. **Define parameters** - What information must the user provide?
5. **Write the workflow** - Create the `.md` file in `.kilocode/workflows/`
6. **Test it** - Invoke with `/filename.md` and refine as needed

## Resources

This skill includes reference documentation and helper scripts:

### references/
- `patterns.md` - Common workflow patterns with detailed examples for release management, project setup, code review, documentation, database operations, and deployment
- `step-patterns.md` - Patterns for structuring workflow steps (action, decision, processing, integration, verification steps)
- `error-handling.md` - Strategies for handling errors and failures in workflows

### scripts/
- `init_workflow.js` - Initialize a new workflow from template (creates `.md` file in `.kilocode/workflows/`)
- `validate_workflow.js` - Validate workflow structure
- `package_workflow.js` - Package workflow for distribution
