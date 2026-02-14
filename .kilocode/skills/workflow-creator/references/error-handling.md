# Error Handling in KiloCode Workflows

Strategies for handling errors and failures in workflow markdown files.

## Error Handling Philosophy

Workflows should be resilient. Design for failure:

1. **Expect failures** - They will happen
2. **Detect early** - Catch problems as soon as possible
3. **Recover gracefully** - Have a plan for each failure mode
4. **Communicate clearly** - Tell the user what went wrong

## Error Handling Patterns

### Conditional Failure Handling

Use conditional steps to handle failures:

```markdown
# Example Workflow

1. Run `npm test` to execute the test suite
2. If tests fail:
   - Analyze the failure output
   - Identify the failing tests
   - Fix the issues
   - Re-run tests
3. If tests pass, proceed to the next step
```

### Retry Pattern

For transient failures:

```markdown
# Example Workflow

1. Attempt to deploy using `npm run deploy`
2. If deployment fails:
   - Wait 10 seconds
   - Retry deployment (up to 3 times)
3. If all retries fail:
   - Report the error to the user
   - Suggest manual intervention
```

### Fallback Pattern

For when primary method fails:

```markdown
# Example Workflow

1. Try to fetch data from primary API using `curl api.example.com/data`
2. If primary API fails:
   - Fall back to secondary API: `curl backup.example.com/data`
3. If both APIs fail:
   - Use cached data if available
   - Otherwise, report error and stop
```

### Validation Pattern

Catch errors early with validation:

```markdown
# Example Workflow

1. Validate input parameters:
   - Check that `branch_name` is provided
   - Check that `branch_name` follows naming convention
   - If validation fails, ask user for correct values
2. Proceed with the workflow only after validation passes
```

## Error Types and Handling

### Input Errors

Problems with user input:

```markdown
# Example Workflow

Parameters needed:
- file_path: Path to the file to process

1. Validate `file_path`:
   - Check that the parameter is provided
   - Use `read_file` to verify the file exists
   - If file doesn't exist, ask user for correct path
2. Process the file
```

### Command Errors

Problems executing commands:

```markdown
# Example Workflow

1. Run `npm install` to install dependencies
2. If command fails:
   - Check if package.json exists
   - Check npm registry connectivity
   - Report specific error to user
   - Suggest fixes based on error type
```

### Integration Errors

Problems with external systems:

```markdown
# Example Workflow

1. Create PR using `gh pr create`
2. If command fails:
   - Check if `gh` CLI is installed
   - Check if user is authenticated: `gh auth status`
   - If not authenticated, guide user to authenticate
   - Retry after authentication
```

## Error Communication

### User-Facing Messages

Be clear and actionable:

❌ Bad:
```markdown
1. If something goes wrong, tell the user
```

✅ Good:
```markdown
1. If deployment fails:
   - Use `ask_followup_question` to inform user:
     "Deployment failed with error: [error message]. 
      Would you like to:
      1. Retry the deployment
      2. Rollback to previous version
      3. View detailed logs"
```

### Logging and Debugging

Include context for debugging:

```markdown
# Example Workflow

1. Run the build command
2. If build fails:
   - Capture the full error output
   - Report to user with context:
     "Build failed at step [X]. 
      Error: [full error message]
      Last 10 lines of output: [output]"
```

## Complete Error Handling Example

```markdown
# Deploy Workflow

You are helping deploy the application. Follow these steps:

## Preconditions

1. Verify git working directory is clean using `git status`
2. If not clean:
   - Ask user: "Working directory has uncommitted changes. Commit or stash them first."
   - Stop workflow

## Deployment Steps

1. Run tests using `execute_command` with `npm test`
2. If tests fail:
   - Report: "Tests failed. Fix the following issues before deploying:"
   - List the failing tests
   - Stop workflow

3. Build the application using `execute_command` with `npm run build`
4. If build fails:
   - Report: "Build failed with error:"
   - Show the error output
   - Stop workflow

5. Deploy using `execute_command` with `npm run deploy:staging`
6. If deployment fails:
   - Attempt rollback: `npm run rollback:staging`
   - Report: "Deployment failed. Rollback attempted."
   - Stop workflow

7. Verify deployment using `execute_command` with `curl -s http://staging.example.com/health`
8. If health check fails:
   - Check logs: `kubectl logs deployment/app`
   - Report: "Deployment completed but health check failed. Check logs."

## Success

If all steps complete:
- Report: "Deployment successful! Application is live at http://staging.example.com"

Parameters needed (ask if not provided):

- Environment (staging, production)
```

## Best Practices Summary

| Pattern | Use When | Example |
|---------|----------|---------|
| Conditional | Any step can fail | `If tests fail, fix and retry` |
| Retry | Transient failures | Network timeouts, rate limits |
| Fallback | Alternative options exist | Primary API → Backup API |
| Validation | User input required | Check parameters before proceeding |
| Rollback | Changes can be undone | Revert deployment on failure |

## Key Principles

1. **Always have a plan for failure** - Every step that can fail should have error handling
2. **Be specific about errors** - Don't just say "it failed", explain what and why
3. **Provide recovery options** - Give the user choices for how to proceed
4. **Stop gracefully** - If the workflow can't continue, inform the user clearly
5. **Keep context** - Preserve error messages and output for debugging
