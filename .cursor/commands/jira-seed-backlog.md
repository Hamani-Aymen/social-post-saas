# Seed Jira backlog (SPS)

Prerequisite: **SPS project exists** on hamaniaymen123.atlassian.net (see `docs/operational/jira-integration.md` Phase 1).

1. Call `getVisibleJiraProjects` — confirm key `SPS` exists. If not, stop and link human to Phase 1.
2. Read `docs/operational/jira-backlog-seed.md` end-to-end.
3. Create epics, then stories/tasks, per the seed doc.
4. Link children to epics; add labels and components from the table.
5. Assign Sprint 1 items to the active/future sprint if the sprint field is writable.
6. Leave every issue in **To Do** — do **not** transition to In Progress (human uses **Start work** in the Atlassian extension).
7. Output a table of created issue keys and URLs.
8. Remind human to **Start sprint** in Jira Backlog UI and connect **GitHub for Jira** if not done.

Do not create tickets in project `SCRUM`.
