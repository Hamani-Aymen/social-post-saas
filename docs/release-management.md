# Release Management & Engineering Playbook

This document defines our release engineering principles, heavily inspired by "FAANG-tier" best practices (Google, Meta, Netflix). While `docs/git-workflow.md` covers the mechanics of commits and hooks, this playbook dictates **how we ship code safely, continuously, and predictably**.

---

## 1. The Core Philosophy: Shift-Left & Automation

In massive-scale organizations, human gatekeeping is a bottleneck. We rely on machines to prove code is safe, allowing software engineers to focus on logic and architecture.

- **Main is Sacred, but Deployable**: The `main` branch must *always* be in a state ready to deploy to production.
- **Fail Fast (Shift-Left)**: Errors should be caught on your local machine before they ever reach a Pull Request. We enforce this via strict Husky hooks (`pre-commit`, `pre-push`) which run linters, formatters, and unit tests locally.
- **Automated Quality Gates**: CI (GitHub Actions) serves as the ultimate source of truth. If CI fails, the PR cannot be merged.

## 2. Decoupling Deployment from Release (Future Architecture)

Traditional environments "release" features by merging a long-lived feature branch into production. This causes massive merge conflicts (Merge Hell) and makes rollbacks incredibly difficult.

> [!NOTE]
> **Future Architecture Request**: We are moving towards **Feature Flags**.
> In the future, we will integrate a native Feature Flag system (e.g., PostHog, LaunchDarkly, or custom). 
> **How it works:** Developers will merge incomplete features directly into `develop` and `main` hidden behind conditional flags. The code is *deployed* to production continually, but only *released* to users when the flag is flipped. This removes the need for enormous, long-lived branches.

## 3. Atomic Iteration & Review Optimization

To avoid review bottlenecks and minimize blast radius during deployment:

- **Atomic PRs**: PRs should aim to be small (ideally 200–400 lines of code). Large architectural changes should be broken down into incremental, backward-compatible PRs.
- **Stacking**: If a feature requires changes across the database, backend services, and frontend UI, prefer separate stacked PRs over one massive PR.

## 4. The "Release Train" Protocol (GitFlow Hybrid)

Because we maintain a standalone staging/integration environment (`develop`) and a production environment (`main`), releasing code requires a specific "Release Train" workflow. 

When a milestone (e.g., Phase 1) is fully integrated into `develop` and ready for production, follow this protocol:

### Step 1: Branch the Release
Cut a release branch directly off `develop`.
```bash
git checkout develop
git pull
git checkout -b release/SPS-XXX-v0.1.0
```

### Step 2: Bump Versions & Changelog
Update version numbers in backend/frontend manifests and document the release notes in `CHANGELOG.md`. If configured, run your automated release scripts:
```bash
npm run release
```
*Commit these specific prep changes.*

### Step 3: Push the Release Branch
```bash
git push -u origin release/SPS-XXX-v0.1.0
```

### Step 4: The Double PR Backport
A release branch modifies the version and changelog. To ensure these modifications persist in both our production and ongoing development histories, we do a "Double PR":
1. **Release PR**: Open a Pull Request from `release/SPS-XXX-v0.1.0` targeting **`main`**. Merge it. 
2. **Backport PR**: Open a Pull Request from `release/SPS-XXX-v0.1.0` targeting **`develop`**. Merge it.

### Step 5: Tag the Release
Go to GitHub Releases, draft a new release pointing to `main`, and create the Git Tag (e.g., `v0.1.0`). Attach the release notes generated in Step 2.

## 5. The Hotfix Workflow (Emergency Response)

When a critical, revenue-impacting bug is identified in production, we do not wait for the standard `develop` cycle.

1. **Branch**: `git checkout main && git pull && git checkout -b hotfix/SPS-YYY-fix-auth-crash`
2. **Fix & Test**: Resolve the issue locally and write a regression test.
3. **Double PR**: Similar to a release, open a PR to **`main`** to fix production immediately. Simultaneously open a PR to **`develop`** so the bug is not re-introduced in the next minor release.
4. **Tag**: Cut a patch release tag (e.g. `v0.1.1`).

## 6. Jira Lifecycle Synchronization

Every branch directly correlates to a Jira lifecycle state.
- **To Do**: Ticket in backlog.
- **In Progress**: Developer creates a `<type>/<JiraKey>-<name>` branch.
- **In Review**: Pull Request is opened.
- **Done**: PR is merged to `develop` (GitHub automatically transitions the Jira ticket to Done upon merge). 

By strictly adhering to these rules, the project minimizes deployment anxiety, ensures historical tracking via Jira, and keeps the codebase perpetually stable.
