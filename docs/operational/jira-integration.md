# Jira integration — from scratch (SPS project)

> **Site:** [hamaniaymen123.atlassian.net](https://hamaniaymen123.atlassian.net)  
> **Target project key:** **`SPS`** (Social Post SaaS)  
> **Companion:** [`git-workflow.md`](./git-workflow.md) · [`../ai/CURSOR_WORKFLOW.md`](../ai/CURSOR_WORKFLOW.md) · [`jira-backlog-seed.md`](./jira-backlog-seed.md)

The default Jira **SCRUM** space created by Atlassian onboarding is **not** this project. Treat it as disposable. This guide rebuilds the correct **`SPS`** project aligned with repo hooks, commits, and PRs.

---

## Architecture (three layers)

```mermaid
flowchart LR
  subgraph jira [Jira Cloud SPS]
    T[Tickets + Sprints]
  end
  subgraph ide [Cursor + VS Code]
    MCP[Atlassian MCP]
    Ext[Atlassian extension]
  end
  subgraph git [Git + GitHub]
    Husky[Husky hooks]
    GHJ[GitHub for Jira]
  end
  T <-->|read/write issues| MCP
  T <-->|Start issue branch| Ext
  Husky -->|SCRUM key from branch| T
  GHJ -->|PR merge → Done| T
```

| Layer            | Tool                  | Purpose                                 |
| ---------------- | --------------------- | --------------------------------------- |
| **Cursor MCP**   | Atlassian Rovo MCP    | Agent creates/edits/transitions tickets |
| **IDE**          | Atlassian for VS Code | Browse issues, Start issue → branch     |
| **Git**          | Husky + commitlint    | Auto-prefix `SPS-XX` from branch name   |
| **CI lifecycle** | GitHub for Jira       | Merge PR → transition to Done           |

---

## Phase 1 — Create the SPS project (Jira UI, ~10 min)

> **MCP cannot create projects.** You must do this once in the browser. Project key is **immutable** after creation — choose **`SPS`** now.

### Step 1: Open project creation

1. Go to [hamaniaymen123.atlassian.net](https://hamaniaymen123.atlassian.net)
2. Click **Projects** (top nav) → **Create project**

### Step 2: Choose the right template

| Setting      | Value                                 | Why                                                                   |
| ------------ | ------------------------------------- | --------------------------------------------------------------------- |
| Template     | **Scrum** (classic / company-managed) | Sprints, backlog, standard workflow — **not** "team-managed" next-gen |
| Project name | `Social Post SaaS`                    | Human-readable                                                        |
| Project key  | **`SPS`**                             | Matches commitlint, branch hooks, PR template                         |
| Access       | Default (or Private if you prefer)    | Solo dev: either works                                                |

**How to tell company-managed vs team-managed:**

- Company-managed: template says "Scrum" with shared workflow schemes; key is editable at creation.
- Team-managed (wrong): auto-key like `SCRUM`, "next-gen", simplified settings — **do not use**.

Direct link (if available): [Create project](https://hamaniaymen123.atlassian.net/jira/projects)

### Step 3: Configure board columns (recommended)

Project settings → **Board** → Columns:

| Column      | Maps to status                          |
| ----------- | --------------------------------------- |
| To Do       | To Do                                   |
| In Progress | In Progress                             |
| In Review   | _(add status)_ or use label `in-review` |
| Done        | Done                                    |

For solo dev, **To Do → In Progress → Done** is enough. Add **In Review** when you want PR-open vs merged distinction.

### Step 4: Add components (optional, best practice)

Project settings → **Components**:

| Component | Description        |
| --------- | ------------------ |
| `api`     | NestJS backend     |
| `android` | Flutter app        |
| `devops`  | CI, hooks, tooling |
| `docs`    | Documentation only |

### Step 5: Add labels convention

Use on every ticket:

| Label      | When                  |
| ---------- | --------------------- |
| `backend`  | API / NestJS          |
| `frontend` | Flutter               |
| `docs`     | Documentation branch  |
| `ci`       | GitHub Actions, Husky |
| `product`  | Scope / discovery     |

### Step 6: Archive the wrong SCRUM project (optional)

1. **Project settings** on "My Scrum Space" → **Details** → **Change project details**
2. **Archive project** (or leave it — agents and hooks only use `SPS`)

---

## Phase 2 — Connect GitHub for Jira (~5 min)

Enables: PR mentions link to tickets; merge → **Done**.

1. [GitHub for Jira](https://github.com/marketplace/jira-software-github) → Install on your GitHub account/org
2. Connect repository: **`social-post-saas`**
3. In Jira: **Apps → GitHub → Configure** → enable **SPS** project
4. Enable automation: **When PR merged → transition issue to Done**

Verify: open a PR with `SPS-1` in the title — Jira should show the development panel.

---

## Phase 3 — Cursor MCP (already configured)

Project file: [`.cursor/mcp.json`](../../.cursor/mcp.json)

```json
{
  "mcpServers": {
    "Atlassian-MCP-Server": {
      "url": "https://mcp.atlassian.com/v1/mcp/authv2"
    }
  }
}
```

1. Cursor → **Settings → Tools & MCP**
2. **Atlassian-MCP-Server** → **Connect** (OAuth)
3. Restart Cursor if tools are missing

### MCP capability matrix

| Action                         | Supported | Tool                                    |
| ------------------------------ | --------- | --------------------------------------- |
| List/search/create/edit issues | Yes       | JQL + CRUD tools                        |
| Transition status              | Yes       | `transitionJiraIssue`                   |
| Comments, worklogs, links      | Yes       | respective tools                        |
| Assign to sprint (Task/Story)  | Yes       | sprint custom field via `editJiraIssue` |
| **Create project**             | **No**    | Jira UI only                            |
| **Start/close sprint**         | **No**    | Jira UI → Backlog                       |
| Rovo semantic search           | No\*      | Use JQL instead                         |

\* Rovo search returns 403 unless Rovo app is installed — JQL works without it.

---

## Phase 4 — Atlassian for VS Code

Recommended in [`.vscode/extensions.json`](../../.vscode/extensions.json).

Workspace JQL filters are preconfigured in [`.vscode/settings.json`](../../.vscode/settings.json) (`atlascode.jira.jqlList`).

### Setup checklist

1. Install **Atlassian for VS Code** (`atlassian.atlascode`)
2. Command Palette → **`Atlassian: Open Settings`** → sign in to **Jira** (separate from Cursor MCP OAuth)
3. Confirm site **`hamaniaymen123.atlassian.net`** is selected
4. Open **Jira** sidebar → expand **Custom JQL** → you should see:
   - **SPS — My open work**
   - **SPS — Start work (Task/Story)** ← use this for **Start issue**
5. **Reload Window** (`Ctrl+Shift+P` → Developer: Reload Window) after first open

### Why tasks might not appear

| Cause                                  | Fix                                                                 |
| -------------------------------------- | ------------------------------------------------------------------- |
| Not signed in to **Jira** in extension | `Atlassian: Open Settings` → Jira login (MCP auth ≠ extension auth) |
| No JQL filters in sidebar              | Use repo `.vscode/settings.json` filters; reload window             |
| Looking at **Epics** only              | **Start issue** works on Task/Story/Bug — not Epic (SPS-1…SPS-4)    |
| Wrong site / old SCRUM project         | Settings → site `hamaniaymen123.atlassian.net`, project **SPS**     |
| Filter shows 0 results                 | Run JQL in browser first (link below) to verify                     |

### Jira Cloud saved filter (browser)

Create a matching filter in Jira web (optional; extension uses workspace JQL):

1. Open [SPS — My open work (JQL)](<https://hamaniaymen123.atlassian.net/issues/?jql=project%20%3D%20SPS%20AND%20assignee%20%3D%20currentUser()%20AND%20status%20!%3D%20Done%20ORDER%20BY%20updated%20DESC>)
2. Click **Save filter** → name: `SPS — My open work`
3. Repeat for [SPS — Start work](<https://hamaniaymen123.atlassian.net/issues/?jql=project%20%3D%20SPS%20AND%20assignee%20%3D%20currentUser()%20AND%20issuetype%20in%20(Task%2C%20Story%2C%20Bug)%20AND%20status%20!%3D%20Done>)

### Branch name prefix (Start work)

Workspace settings in [`.vscode/settings.json`](../../.vscode/settings.json):

| Setting                                                 | Value                                                                                          |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `atlascode.jira.startWorkBranchTemplate.customTemplate` | `{{{prefix}}}{{{issueKey}}}-{{{summary}}}` (no extra `/` — extension adds it after the prefix) |
| `atlascode.jira.startWorkBranchTemplate.customPrefixes` | `feature`, `bugfix`, `hotfix`, `docs`, `refactor`                                              |

**Start work** should suggest e.g. `feature/SPS-6-dev-automation-stack` (not bare `SPS-6-...`). Pick **feature** in the prefix dropdown if it is not pre-selected — **Task** issue types default to “Other” without repo settings.

Reload window after changing these settings.

### Status policy (To Do → In Progress)

| Who                  | Status rule                                                                           |
| -------------------- | ------------------------------------------------------------------------------------- |
| **Agent / MCP seed** | Create and leave all issues in **To Do**. **Never** transition to In Progress.        |
| **You (Start work)** | Extension moves ticket **To Do → In Progress** when you start work (transition `21`). |
| **PR merge**         | GitHub for Jira → **Done**                                                            |

If a ticket is already In Progress before you start, move it back to **To Do** in Jira (or ask the agent via MCP) so **Start work** owns the transition.

### Start issue (branch + Jira sync)

1. Jira sidebar → **SPS — Start work (Task/Story)** (To Do items only)
2. Right-click **SPS-6** → **Start issue** (or open ticket → Start issue)
3. Confirm prefix **feature/** and branch name → extension creates branch, links Development panel, sets **In Progress**

---

## Phase 5 — Seed the backlog (agent)

After **Phase 1** is complete, tell the agent:

> "SPS project is created — seed the backlog"

The agent runs [`jira-backlog-seed.md`](./jira-backlog-seed.md) via MCP (`createJiraIssue`, epic links, sprint assignment).

Then in Jira UI:

1. Open **Backlog**
2. Review seeded tickets
3. Click **Start sprint** on Sprint 1

---

## Site constants (for agents)

| Constant      | Value                                  |
| ------------- | -------------------------------------- |
| Site URL      | `https://hamaniaymen123.atlassian.net` |
| cloudId (MCP) | `hamaniaymen123.atlassian.net`         |
| Cloud UUID    | `76e16bff-aa6a-4ec3-8fc8-5ea359beb495` |
| Project key   | **`SPS`**                              |
| Sprint field  | `customfield_10020`                    |
| Board ID      | 34                                     |

---

## Current backlog (seeded 2026-06-15)

Board: [SPS Backlog](https://hamaniaymen123.atlassian.net/jira/software/projects/SPS/boards/34/backlog)

### Epics

| Key                                                        | Summary                             |
| ---------------------------------------------------------- | ----------------------------------- |
| [SPS-1](https://hamaniaymen123.atlassian.net/browse/SPS-1) | Dev automation & quality gates      |
| [SPS-2](https://hamaniaymen123.atlassian.net/browse/SPS-2) | v1.0 — Facebook Page publish MVP    |
| [SPS-3](https://hamaniaymen123.atlassian.net/browse/SPS-3) | Product discovery & scope (Gate 11) |
| [SPS-4](https://hamaniaymen123.atlassian.net/browse/SPS-4) | v0.2 — Android shell polish         |

### Sprint 1 candidates (drag into sprint → Start sprint)

| Key                                                        | Type  | Summary                     | Epic  |
| ---------------------------------------------------------- | ----- | --------------------------- | ----- |
| [SPS-6](https://hamaniaymen123.atlassian.net/browse/SPS-6) | Task  | Dev automation stack        | SPS-1 |
| [SPS-5](https://hamaniaymen123.atlassian.net/browse/SPS-5) | Task  | Jira MCP + integration docs | SPS-1 |
| [SPS-7](https://hamaniaymen123.atlassian.net/browse/SPS-7) | Story | Complete discovery Gate 11  | SPS-3 |

### Backlog (v0.2 under SPS-4, v1.0 under SPS-2)

SPS-8 … SPS-16 — Open board or `project = SPS AND key >= SPS-8 ORDER BY key`

---

## Branch, commit, PR conventions

```
feature/SPS-6-dev-automation-stack
bugfix/SPS-42-fix-token-refresh
docs/SPS-18-improve-documentation
```

Commit (Husky auto-prefixes from branch):

```
SPS-6 feat(tooling): add validate:all gate
```

PR title:

```
SPS-6 feat(tooling): add dev automation stack
```

PR template: [`.github/pull_request_template.md`](../../.github/pull_request_template.md)

Smart Commits (optional, in commit body):

```
SPS-6 #comment Fixed CI #transition "In Review"
```

---

## Sprint workflow (solo dev best practice)

| Step            | Who         | Action                                               |
| --------------- | ----------- | ---------------------------------------------------- |
| Plan            | You + agent | Groom backlog; agent can create tickets via MCP      |
| Sprint planning | You         | Drag tickets into sprint; **Start sprint** in UI     |
| Daily           | Agent + you | `/start-ticket` → plan → `/implement-ticket`         |
| Review          | You         | Open PR; ticket → In Review (manual or Smart Commit) |
| Done            | GitHub      | Merge PR → GitHub for Jira → Done                    |

### Useful JQL

```
project = SPS AND sprint in openSprints() ORDER BY rank
project = SPS AND assignee = currentUser() AND status != Done
project = SPS AND labels = backend AND status = "To Do"
```

---

## Troubleshooting

| Problem                        | Fix                                                       |
| ------------------------------ | --------------------------------------------------------- |
| `SPS` project not found in MCP | Complete Phase 1; verify project key in Jira settings     |
| Commits missing Jira key       | Branch must contain `SPS-NNN` (e.g. `feature/SPS-19-...`) |
| MCP tools greyed out           | Reconnect OAuth in Cursor MCP settings                    |
| PR doesn't close ticket        | Install/configure GitHub for Jira (Phase 2)               |
| Wrong project key `SCRUM`      | Archive SCRUM; use SPS only — repo hooks expect `SPS`     |
| Extension shows no issues      | Jira login in extension + reload; see Phase 4 checklist   |

---

## Learning sources

- [Atlassian Rovo MCP — IDE setup](https://support.atlassian.com/atlassian-rovo-mcp-server/docs/setting-up-ides/)
- [GitHub for Jira](https://support.atlassian.com/jira-cloud-administration/docs/integrate-with-github/)
- [Jira Smart Commits](https://support.atlassian.com/jira-software-cloud/docs/process-issues-with-smart-commits/)
- [Create project REST API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-projects/) (requires API token; MCP does not expose this)
