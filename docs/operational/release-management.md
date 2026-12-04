# Release Management & Engineering Playbook

> **Trio nav**: You are in `operational/` (DevOps playbooks).
> For the CI/CD topology rules → [`operational/ci-cd-architecture.md`](./ci-cd-architecture.md)
> For the Git workflow mechanics → [`operational/git-workflow.md`](./git-workflow.md)

> [!CAUTION]
> **The git commands in this document are for human developers only.**
> AI agents are strictly forbidden from running ANY git command per `AGENTS.md` section 2. All version control operations must be performed manually by the developer.

---

---

## 1. The Core Philosophy: Shift-Left & Automation

In massive-scale organizations, human gatekeeping is a bottleneck. We rely on machines to prove code is safe, allowing software engineers to focus on logic and architecture.

- **Main is Sacred, but Deployable**: The `main` branch must _always_ be in a state ready to deploy to production.
- **Fail Fast (Shift-Left)**: Errors should be caught on your local machine before they ever reach a Pull Request. We enforce this via strict Husky hooks (`pre-commit`, `pre-push`) which run linters, formatters, and unit tests locally.
- **Automated Quality Gates**: CI (GitHub Actions) serves as the ultimate source of truth. If CI fails, the PR cannot be merged.
- **Automated Rollback**: Deploy scripts must ping the `/liveness` and `/readiness` health probes. If they fail post-deploy, the deployment is automatically rolled back.
- **Zero-Downtime Reloads**: Use `pm2 reload` (not `restart`) or equivalent Docker orchestration to deploy updates without dropping active API connections.

### 1.1 Database Migrations (Expand/Contract)

Never execute destructive, locking schema changes (like `ALTER TABLE ... ADD NOT NULL` without a default) in a CI pipeline. This locks the table, blocks incoming HTTP requests, and causes downtime.
Instead, use the 4-phase Expand/Contract pattern:

1. Add new feature (nullable column).
2. Deploy code mapping to both old and new.
3. Asynchronously backfill data.
4. Add the `NOT NULL` constraint safely.

## 2. Decoupling Deployment from Release (Future Architecture)

Traditional environments "release" features by merging a long-lived feature branch into production. This causes massive merge conflicts (Merge Hell) and makes rollbacks incredibly difficult.

> [!NOTE]
> **Future Architecture Request**: We are moving towards **Feature Flags**.
> In the future, we will integrate a native Feature Flag system (e.g., PostHog, LaunchDarkly, or custom).
> **How it works:** Developers will merge incomplete features directly into `develop` and `main` hidden behind conditional flags. The code is _deployed_ to production continually, but only _released_ to users when the flag is flipped. This removes the need for enormous, long-lived branches.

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

_Commit these specific prep changes._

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
- **In Review**: Pull Request is opened (Jira Automation rule — see [`jira-integration.md`](./jira-integration.md) Phase 2b).
- **Done**: PR is merged to `develop` (Jira Automation **Pull request merged → Done** rule).

By strictly adhering to these rules, the project minimizes deployment anxiety, ensures historical tracking via Jira, and keeps the codebase perpetually stable.
