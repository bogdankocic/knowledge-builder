# Common Workflow Patterns

This document provides ready-to-use workflow patterns for common tasks.

## Release Management

### Basic Release Workflow

```markdown
# Release Workflow

You are helping create a new release. Follow these steps:

1. Use `execute_command` to run `git log --oneline [last-tag]..HEAD` and gather merged PRs
2. Generate a changelog from the commit messages
3. Update version numbers in package.json (or relevant config files)
4. Create a release branch and tag using `git checkout -b release/[version]`
5. Deploy to staging environment using the appropriate deployment command

Parameters needed (ask if not provided):

- Version number (e.g., 1.2.0)
- Last release tag
```

### Semantic Release Workflow

```markdown
# Semantic Release

You are helping with semantic versioning release. Follow these steps:

1. Analyze commits since last release using `git log --pretty=format:"%s" [last-tag]..HEAD`
2. Determine version bump based on conventional commits:
   - `feat:` → minor version
   - `fix:` → patch version
   - `BREAKING CHANGE:` → major version
3. Update CHANGELOG.md with new entries
4. Update version in all relevant files
5. Create git tag and push

Parameters needed (ask if not provided):

- Last release tag
```

## Project Setup

### New Project Initialization

```markdown
# Project Setup

You are helping set up a new project. Follow these steps:

1. Clone repository template using `execute_command` with `git clone [template-url] [project-name]`
2. Install dependencies:
   - For Node.js: `npm install`
   - For Python: `pip install -r requirements.txt`
   - For both: run both commands
3. Configure environment files:
   - Copy `.env.example` to `.env`
   - Ask user for required environment variables
4. Initialize database/services if needed
5. Run initial tests to verify setup

Parameters needed (ask if not provided):

- Project name
- Template repository URL
- Required environment variables
```

### Development Environment Setup

```markdown
# Dev Environment Setup

You are helping configure a development environment. Follow these steps:

1. Check for existing configuration files using `read_file` on:
   - `.nvmrc` or `.python-version`
   - `docker-compose.yml`
   - `.env.example`
2. Verify required tools are installed using `execute_command`:
   - Node.js: `node --version`
   - Python: `python --version`
   - Docker: `docker --version`
3. Install dependencies for the project
4. Set up pre-commit hooks if configured
5. Start development server to verify everything works

Parameters needed (ask if not provided):

- Project type (Node.js, Python, etc.)
```

## Code Review Preparation

### Pre-Commit Review

```markdown
# Pre-Commit Review

You are helping prepare code for commit. Follow these steps:

1. Use `search_files` with regex `TODO|FIXME|console\.log|debugger` to find issues
2. Run linting using `execute_command`:
   - Node.js: `npm run lint`
   - Python: `flake8` or `pylint`
3. Run formatting check:
   - Node.js: `npm run format:check`
   - Python: `black --check .`
4. Execute test suite: `npm test` or `pytest`
5. Report any issues found and ask if they should be fixed

Parameters needed (ask if not provided):

- None (uses project configuration)
```

### PR Preparation

```markdown
# PR Preparation

You are helping prepare a pull request. Follow these steps:

1. Run pre-commit review workflow steps
2. Use `execute_command` to get recent commits: `git log --oneline -10`
3. Generate PR description from commit messages
4. Check for breaking changes or migration needs
5. Create PR using `gh pr create` with generated description

Parameters needed (ask if not provided):

- Branch name
- Reviewers to assign
- PR title (if different from last commit)
```

## Documentation Generation

### API Documentation

```markdown
# Generate API Docs

You are helping generate API documentation. Follow these steps:

1. Use `search_files` to find all API route files
2. Extract route definitions, parameters, and responses
3. Generate OpenAPI/Swagger specification
4. Create markdown documentation for each endpoint
5. Update the main API documentation file

Parameters needed (ask if not provided):

- API framework (Express, Fastify, etc.)
- Output format (OpenAPI, Markdown, both)
```

### README Generation

```markdown
# Generate README

You are helping create a README file. Follow these steps:

1. Use `read_file` to examine:
   - package.json or pyproject.toml for project info
   - Existing documentation files
   - Main entry point files
2. Extract project name, description, and dependencies
3. Identify installation and usage instructions
4. Generate comprehensive README with:
   - Project description
   - Installation steps
   - Usage examples
   - Configuration options
   - Contributing guidelines

Parameters needed (ask if not provided):

- Project name (if not in config files)
- Additional sections to include
```

## Database Operations

### Database Migration

```markdown
# Database Migration

You are helping create a database migration. Follow these steps:

1. Analyze the required schema changes
2. Create migration file following project conventions:
   - Node.js (Knex): `knex migrate:make [migration-name]`
   - Node.js (Prisma): Update schema.prisma, then `npx prisma migrate dev`
   - Python (Alembic): `alembic revision -m "[message]"`
3. Write up migration code with proper up/down methods
4. Write rollback migration
5. Test migration on a copy of the database

Parameters needed (ask if not provided):

- Migration description
- Schema changes required
```

### Database Backup

```markdown
# Database Backup

You are helping create a database backup. Follow these steps:

1. Identify database type using `read_file` on config files
2. Create backup using appropriate command:
   - PostgreSQL: `pg_dump [database] > backup.sql`
   - MySQL: `mysqldump [database] > backup.sql`
   - MongoDB: `mongodump --db [database] --out ./backup`
3. Compress backup file: `gzip backup.sql`
4. Verify backup integrity
5. Store backup in designated location

Parameters needed (ask if not provided):

- Database name
- Backup location
```

## Deployment

### Staging Deployment

```markdown
# Deploy to Staging

You are helping deploy to staging environment. Follow these steps:

1. Run all tests: `npm test` or `pytest`
2. Build the application:
   - Node.js: `npm run build`
   - Python: No build step typically needed
3. Deploy using project-specific command:
   - Docker: `docker-compose -f docker-compose.staging.yml up -d`
   - Kubernetes: `kubectl apply -f k8s/staging/`
   - Server: `rsync -avz ./dist/ user@staging:/app/`
4. Run database migrations if needed
5. Verify deployment with health check

Parameters needed (ask if not provided):

- Deployment method (Docker, Kubernetes, server)
```

### Production Deployment

```markdown
# Deploy to Production

You are helping deploy to production. Follow these steps:

1. Verify staging deployment was successful
2. Create a backup of current production state
3. Run final test suite
4. Deploy using blue-green or rolling update strategy
5. Monitor logs for errors after deployment
6. Roll back if critical errors detected

Parameters needed (ask if not provided):

- Deployment strategy
- Rollback threshold (error rate, response time)
```

## Testing

### Test Suite Runner

```markdown
# Run Tests

You are helping run the test suite. Follow these steps:

1. Detect test framework from config files
2. Run appropriate test command:
   - Jest: `npm test`
   - Pytest: `pytest`
   - Go: `go test ./...`
3. Analyze test results
4. For failing tests:
   - Identify the failure reason
   - Suggest fixes
   - Re-run specific tests after fixes
5. Generate test coverage report if available

Parameters needed (ask if not provided):

- Test filter (specific files or patterns)
- Coverage threshold
```

### Integration Test Setup

```markdown
# Integration Tests

You are helping run integration tests. Follow these steps:

1. Check for docker-compose or test environment config
2. Start test dependencies (databases, queues, etc.)
3. Wait for services to be ready
4. Run integration tests with appropriate environment variables
5. Tear down test services after completion
6. Report results and any issues

Parameters needed (ask if not provided):

- Services needed (database type, message queue, etc.)
- Test environment variables
```

## Git Operations

### Branch Cleanup

```markdown
# Branch Cleanup

You are helping clean up git branches. Follow these steps:

1. List all local branches: `git branch`
2. List remote branches: `git branch -r`
3. Identify merged branches: `git branch --merged main`
4. Ask user which branches to delete
5. Delete selected local branches: `git branch -d [branch]`
6. Delete selected remote branches: `git push origin --delete [branch]`

Parameters needed (ask if not provided):

- Main branch name (main, master, etc.)
- Branches to preserve
```

### Conflict Resolution

```markdown
# Resolve Conflicts

You are helping resolve merge conflicts. Follow these steps:

1. Identify conflicted files: `git status`
2. Use `read_file` to examine each conflicted file
3. Analyze the conflict markers and understand both versions
4. Propose resolution for each conflict
5. Apply resolutions and stage files: `git add [file]`
6. Complete the merge: `git commit`

Parameters needed (ask if not provided):

- Resolution preference (keep ours, keep theirs, or merge both)
```

## Best Practices Summary

### Writing Effective Workflows

1. **Be specific about tools** - Name the exact tool or command to use
2. **Handle failures** - Include what to do if a step fails
3. **Ask for parameters** - Clearly list what information is needed
4. **Use numbered steps** - Makes it easy to follow progress
5. **Keep it simple** - Workflows are just instructions, not code

### Tool Reference

| Task | Tool | Example |
|------|------|---------|
| Read files | `read_file` | `read_file` on `package.json` |
| Search code | `search_files` | `search_files` with regex pattern |
| Run commands | `execute_command` | `execute_command` with `npm test` |
| Write files | `write_file` | `write_file` to create new files |
| Ask user | `ask_followup_question` | Get missing parameters |
| New task | `new_task` | Switch to specialized mode |
