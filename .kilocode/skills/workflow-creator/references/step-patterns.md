# Step Patterns for KiloCode Workflows

Patterns for structuring effective workflow steps in KiloCode markdown files.

## Basic Step Structure

Keep steps simple and actionable:

```markdown
1. [Action verb] [specific task] using [tool/method]
2. [Next action]
3. [Continue...]
```

## Step Types

### Action Step

Performs a specific action using a tool:

```markdown
# Example Workflow

1. Use `read_file` to examine the package.json for dependencies
2. Use `execute_command` with `npm outdated` to check for updates
3. Create a summary of packages that need updating
```

### Decision Step

Makes a branching decision:

```markdown
# Example Workflow

1. Run `npm test` to execute the test suite
2. If tests pass:
   - Proceed to deployment step
3. If tests fail:
   - Analyze the failure output
   - Fix the failing tests
   - Re-run tests before proceeding
```

### Processing Step

Transforms or processes data:

```markdown
# Example Workflow

1. Use `read_file` to load the source data file
2. Parse the JSON content and extract relevant fields
3. Transform the data into the target format
4. Use `write_file` to save the processed output
```

### Integration Step

Interacts with external systems:

```markdown
# Example Workflow

1. Use `execute_command` with `gh pr list` to get open PRs
2. For each PR, fetch the details using `gh pr view [number]`
3. Create a summary report of all open PRs
```

### Verification Step

Confirms previous actions:

```markdown
# Example Workflow

1. Deploy the application using `npm run deploy`
2. Wait 30 seconds for deployment to complete
3. Use `execute_command` with `curl -s http://api/health` to verify
4. If health check fails, check logs and diagnose the issue
```

## Step Sequencing Patterns

### Linear Sequence

Simple A → B → C flow:

```markdown
# Linear Workflow

1. Install dependencies using `npm install`
2. Run the build using `npm run build`
3. Execute tests using `npm test`
4. Deploy using `npm run deploy`
```

### Conditional Branching

A → B or C based on condition:

```markdown
# Branching Workflow

1. Check the current branch using `git branch --show-current`
2. If on main/master:
   - Create a new feature branch
   - Switch to the new branch
3. If on a feature branch:
   - Proceed with the changes
```

### Loop/Iteration

Repeat until condition met:

```markdown
# Iterative Workflow

1. Get list of files to process
2. For each file:
   - Read the file content
   - Apply the transformation
   - Save the modified file
3. Report summary of changes
```

### Parallel Paths

Multiple concurrent steps:

```markdown
# Parallel Workflow

1. Start parallel tasks:
   - Run linting: `npm run lint`
   - Run type checking: `npm run typecheck`
   - Run tests: `npm test`
2. Wait for all tasks to complete
3. If any task failed, report errors and stop
4. If all passed, proceed to deployment
```

## Best Practices

### Be Specific with Tools

❌ Vague:
```markdown
1. Check the code for issues
```

✅ Specific:
```markdown
1. Use `search_files` with regex `TODO|FIXME|console\.log` to find code issues
```

### Define Measurable Outcomes

❌ Subjective:
```markdown
1. Make sure tests pass
```

✅ Measurable:
```markdown
1. Run `npm test` and verify exit code is 0
2. If exit code is not 0, analyze failures and fix
```

### Handle Failures Explicitly

❌ No failure handling:
```markdown
1. Deploy to production
```

✅ With failure handling:
```markdown
1. Deploy to production using `npm run deploy:prod`
2. If deployment fails:
   - Check the error logs
   - Rollback if necessary using `npm run rollback`
   - Notify the team of the failure
```

### Clear Transitions

❌ Ambiguous:
```markdown
1. Do the first thing
2. Continue with the next thing
```

✅ Clear:
```markdown
1. Run the test suite using `npm test`
2. After tests pass, build the project using `npm run build`
3. After build completes, deploy using `npm run deploy`
```

## Tool Reference for Steps

| Task | Recommended Tool | Example Usage |
|------|------------------|---------------|
| Read file contents | `read_file` | `read_file` on `config.json` |
| Search codebase | `search_files` | `search_files` with regex pattern |
| Run shell commands | `execute_command` | `execute_command` with `npm test` |
| Create/modify files | `write_file` | `write_file` to create new file |
| Ask user for input | `ask_followup_question` | Get missing parameters |
| Switch context | `new_task` | Delegate to specialized mode |
| List directory contents | `list_files` | `list_files` on `src/` |
| Delete files | `delete_file` | Remove unwanted files |
