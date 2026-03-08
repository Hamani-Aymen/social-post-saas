# Git Workflow Guide

This document outlines the engineering workflow for the Social Post SaaS project.

## 1. Branch Naming Convention

Every branch must reference a Jira issue key.

- **Format**: `<type>/<JIRA-KEY>-<description>`
- **Example**: `feature/SP-24-create-post-endpoint`

**Types**:
- `feature/`: New features
- `bugfix/`: Bug fixes
- `hotfix/`: Critical production fixes
- `docs/`: Documentation changes
- `refactor/`: Code refactoring

## 2. Commit Message Convention

We enforce conventional commits prefixed with the Jira issue key.

- **Format**: `<JIRA-KEY> <type>(scope): <description>`
- **Example**: `SP-24 feat(post): add create post endpoint`

**Common Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation updates
- `refactor`: Code changes that neither fix a bug nor add a feature
- `test`: Adding missing tests or correcting existing tests
- `chore`: Updates to build process, auxiliary tools, and libraries

## 3. Pull Request Process

1. **Title**: Must contain the Jira key (e.g., `SP-24 feat(post): implement create post endpoint`).
2. **Template**: Fill out the provided PR template.
3. **Review**: At least one approval is required before merging.
4. **Transition**: Merging the PR will automatically move the Jira issue to **DONE** (if integration is configured).

## 4. Jira Integration

- **Smart Commits**: Use `#comment`, `#time`, and `#transition` in your commits to update Jira issues directly.
  - Example: `SP-24 #comment Fixed validation #transition "In Review"`
- **VS Code Extension**: Use the **Atlassian for VS Code** extension to manage issues and branches directly from your editor.

## 5. Automation & Versioning

- **Semantic Versioning**: We use `standard-version` to automate version bumps and changelog generation.
- **Changelog**: The `CHANGELOG.md` is automatically updated on every release.
- **Pre-commit Hooks**: We use **Husky** and **lint-staged** to ensure linting and formatting rules are met before every commit.
- **Commit Linting**: Commit messages are validated against the conventional commit standard and must include a Jira issue key.

### Helpful CLI Tools

- **GitHub CLI (`gh`)**: Create PRs directly from the terminal.
  ```bash
  gh pr create --title "SP-24 feat(post): implement create post endpoint" --body-file .github/pull_request_template.md
  ```
- **Commitizen (`cz`)**: Use `npm run commit` to get a guided commit message prompt.

### Release Process
To cut a new release:
```bash
npm run release
```
This will:
1. Bump the version in `package.json`.
2. Generate/update `CHANGELOG.md`.
3. Create a git tag.

> [!TIP]
> **Dependency Management**: This project uses a monorepo structure.
> - **Root**: Contains repo-wide tools (Husky, commitlint, standard-version).
> - **Backend**: Contains NestJS specific dependencies.
> - **Frontend**: Contains Flutter specific code.
> Use `npm run <script>` from the root for global tasks, or navigate to sub-folders for specific module development.
