# Ship PR (drafting assist)

**Level: drafting assist** — you prepare text; I open the PR in GitHub UI or via `gh`.

1. Confirm **`npm run verify:backend`** passes (zero issues).
2. Run read-only: `git status`, `git diff`, `git log develop..HEAD --oneline`.
3. Draft PR title: `SPS-XX <type>(<scope>): <description>` matching commitlint.
4. Fill `.github/pull_request_template.md` sections (ticket link, description, checklist).
5. Output the title and body in copy-paste ready form.
6. Tell me to create the PR using **GitHub Pull Requests extension** or `gh pr create --base develop`.
7. Do NOT run mutating git commands.
