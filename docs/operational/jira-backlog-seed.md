# Jira backlog seed — project SPS

> **Run after** [`jira-integration.md`](./jira-integration.md) Phase 1 (SPS project exists in Jira).  
> Agent executes via Atlassian MCP (`createJiraIssue`, `editJiraIssue`, `createIssueLink`).

---

## Epic structure

| Epic key (after create) | Summary                             | Labels                |
| ----------------------- | ----------------------------------- | --------------------- |
| SPS-E1                  | Dev automation & quality gates      | `devops`, `ci`        |
| SPS-E2                  | Product discovery & scope (Gate 11) | `product`, `docs`     |
| SPS-E3                  | v0.2 — Android shell polish         | `backend`, `frontend` |
| SPS-E4                  | v1.0 — Facebook Page publish MVP    | `backend`, `frontend` |

Link child Stories/Tasks to epics via **parent** field (team-managed) or **Epic Link** custom field (company-managed — discover field id with `getJiraIssue` `*all` on first epic).

---

## Sprint 1 — Dev automation (active work)

| Type  | Summary                     | Description                                                                                                                 | Labels         | Component |
| ----- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------- | --------- |
| Task  | Dev automation stack        | Husky hooks, dependency-cruiser, madge, validate:all, CI, Cursor rules/commands. Branch: feature/SPS-6-dev-automation-stack | `ci`, `devops` | devops    |
| Task  | Jira MCP + integration docs | MCP config, jira-integration.md, GitHub for Jira setup                                                                      | `docs`, `ci`   | devops    |
| Story | Complete discovery Gate 11  | Owner reviews DISCOVERY_CHECKLIST.md; SCOPE.md approved before product code                                                 | `product`      | docs      |

---

## Backlog — v0.2 polish

| Type  | Summary                                                  | Labels     | Component | Notes                                                          |
| ----- | -------------------------------------------------------- | ---------- | --------- | -------------------------------------------------------------- |
| Task  | OpenAPI/Swagger export (`openapi.json`)                  | `backend`  | api       | **Check SPS-9 first:** `project = SPS AND summary ~ "OpenAPI"` |
| Task  | Flutter platform folders + pub get verification (SPS-8)  | `frontend` | android   | Prototype per ADR-005; merge before ADR-009 migration          |
| Story | ADR-009 Flutter stack + doc cascade                      | `docs`     | android   | Supersedes ADR-005; no Dart in this story                      |
| Story | Flutter: auth stack migration (GetIt, go_router, domain) | `frontend` | android   | After OpenAPI + ADR-009; auth pilot only                       |
| Story | Flutter: posts stack migration                           | `frontend` | android   | After auth migration                                           |
| Task  | APK demo: auth + posts CRUD end-to-end                   | `frontend` | android   | After posts migration                                          |

---

## Backlog — v1.0 Facebook MVP

| Type  | Summary                                        | Labels     | Component |
| ----- | ---------------------------------------------- | ---------- | --------- |
| Story | Facebook Page OAuth connect/disconnect         | `backend`  | api       |
| Story | PublishPostUseCase — sync video publish        | `backend`  | api       |
| Story | POST /posts/:id/publish + status transitions   | `backend`  | api       |
| Story | Android: connect Facebook + publish UX         | `frontend` | android   |
| Task  | Unit tests PublishPostUseCase (mocked adapter) | `backend`  | api       |
| Task  | E2E publish path (Facebook sandbox)            | `backend`  | api       |

---

## Agent seed procedure

1. Confirm project: `getVisibleJiraProjects` → key `SPS` exists
2. Create epics (4) → note keys returned
3. Create Sprint 1 tasks/stories → link to epics
4. Create v0.2 + v1.0 backlog items — **status must stay To Do**
5. **Never** call `transitionJiraIssue` to In Progress during seeding; the human uses **Start work** in the IDE for that
6. Discover sprint field: `getJiraIssue` on first task with `fields: ["*all"]` → find sprint custom field id
7. Assign Sprint 1 items to sprint via `editJiraIssue` (if field writable)
8. Post summary comment on first epic listing created keys
9. Tell human: **Start sprint** in Jira Backlog UI; use **Start work** on a To Do ticket to move it to In Progress

---

## Post-seed verification JQL

```
project = SPS ORDER BY created DESC
project = SPS AND issuetype = Epic
project = SPS AND summary ~ "automation"
```

Expected: ≥4 epics, ≥3 sprint-1 items, ≥6 v1.0 backlog items.
