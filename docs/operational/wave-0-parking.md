# Wave 0 parking & cross-station sync

> **Authority for parked Wave 0 decisions** across work PC and home PC.  
> Update this file when parking/un-parking tickets. Also log sessions in [`AGENTS_LOG.md`](../../AGENTS_LOG.md).  
> Last owner sync: **2026-07-27** (home PC after work-PC pull).

---

## Two-station rule

1. **Push before leaving a PC**; **pull/fetch on the other** before continuing.
2. **Decisions live in git** (this doc + AGENTS_LOG + CHANGELOG) — not only in chat.
3. **One agent feature branch at a time**; Jira **Start work** owns the branch name.
4. If META/docs land on a compute-named branch (e.g. `feature/SPS-28-…`), record the split here and ensure **compute AC has a surviving Jira key** before merge closes the branch ticket.

---

## Current path (until near prod)

| Use                | Path                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| API + Meta webhook | Local Nest + **static ngrok** ([`messenger-oauth-runbook.md`](./messenger-oauth-runbook.md))                                                      |
| Meta permissions   | **Standard Access** + **App Testers** ([`meta-api-operating-process.md`](./meta-api-operating-process.md) § Standard vs Advanced)                 |
| Legal URLs         | GitHub Pages `dellali-legal` — Privacy + Terms live                                                                                               |
| Owned VPS / Oracle | **Parked** — see [SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67) · fit matrix [`prod-hosting-options.md`](./prod-hosting-options.md) |

---

## Ticket board (Wave 0 META + DAY0)

| Key                                                          | Blueprint            | Status             | Decision                                                                                                                                                                                       |
| ------------------------------------------------------------ | -------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [SPS-23](https://hamaniaymen123.atlassian.net/browse/SPS-23) | W0-1 Privacy/ToS     | **Done**           | Pages + Meta paste + Account Legal links                                                                                                                                                       |
| [SPS-24](https://hamaniaymen123.atlassian.net/browse/SPS-24) | W0-2 BV              | **Done**           | Closed as **Standard Access deferral** — no formal Algerian business docs for now                                                                                                              |
| [SPS-25](https://hamaniaymen123.atlassian.net/browse/SPS-25) | W0-4script           | **Done**           | Photo-path screencast **script** only ([`app-review-screencast-script.md`](./app-review-screencast-script.md))                                                                                 |
| [SPS-66](https://hamaniaymen123.atlassian.net/browse/SPS-66) | W0-deletion          | To Do              | Next cheap META: `data-deletion.html` on `dellali-legal`                                                                                                                                       |
| [SPS-26](https://hamaniaymen123.atlassian.net/browse/SPS-26) | W0-AR-video          | **Parked**         | After Wave 1 video ([SPS-41](https://hamaniaymen123.atlassian.net/browse/SPS-41) + [SPS-46](https://hamaniaymen123.atlassian.net/browse/SPS-46))                                               |
| [SPS-27](https://hamaniaymen123.atlassian.net/browse/SPS-27) | W0-3 Advanced Access | **Parked**         | Needs real BV + [SPS-29](https://hamaniaymen123.atlassian.net/browse/SPS-29) record + [SPS-31](https://hamaniaymen123.atlassian.net/browse/SPS-31) live webhook; not needed on Standard Access |
| [SPS-28](https://hamaniaymen123.atlassian.net/browse/SPS-28) | W0-5 (branch)        | Merge closes       | Branch holds SPS-23/24/25 docs — **not** the VPS. Compute moved to **SPS-67**                                                                                                                  |
| [SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67) | W0-5 carry-forward   | **Parked / To Do** | Prod compute / deploy host when near prod                                                                                                                                                      |
| [SPS-29](https://hamaniaymen123.atlassian.net/browse/SPS-29) | W0-4record           | Parked             | After script + live webhook                                                                                                                                                                    |
| [SPS-30](https://hamaniaymen123.atlassian.net/browse/SPS-30) | W0-6 Postgres        | Later              | Managed Neon/Supabase — not self-host on VPS day 0                                                                                                                                             |
| [SPS-31](https://hamaniaymen123.atlassian.net/browse/SPS-31) | W0-7 HTTPS webhook   | Later              | Blocked by owned compute ([SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67) blocks SPS-31)                                                                                          |

---

## SPS-67 — when to un-park compute

Start work on SPS-67 when **any** of:

- Need **stable HTTPS** that is not ngrok (Meta Live / App Review webhook)
- External seller demo cannot depend on your laptop staying online
- Real production cutover

### Avenues (documented for later — no hard 60-minute kill)

1. **Oracle Always Free** — [oracle.com/cloud/free](https://www.oracle.com/cloud/free/): trial $300/30d + Always Free; **2× AMD** (1/8 OCPU + 1 GB) and/or **Ampere A1** (up to 12 GB as 1–2 VMs). Explore regions/ADs/shapes fully. FAQ: **no virtual/prepaid/single-use cards**.
2. **Hetzner Cloud**, then **Contabo** if payment blocked.
3. **Friend VPS** — document owner, SSH, whether 80/443 can open for SPS-31.

Deliverable when done: `docs/operational/prod-compute.md` inventory (no secrets) + Algeria payment or friend-access note.  
Fit criteria (what can / cannot host Nest + Meta): [`prod-hosting-options.md`](./prod-hosting-options.md).

**Out of scope on SPS-67:** Nest/TLS/webhook (SPS-31), managed Postgres (SPS-30).

---

## Branch note (`feature/SPS-28-…`)

Commits on this branch (ahead of `develop`) include Account legal links, Standard Access docs, screencast script, ADR/meta updates. Merging to `develop` may auto-**Done** SPS-28 via GitHub for Jira. That is intentional for the **docs/META** work; **do not** treat Done on SPS-28 as “VPS exists.” Use **SPS-67** for the host.

---

## Suggested next (agent)

1. Merge/PR `feature/SPS-28-…` → `develop` when ready (lands parking doc + META work).
2. Optional cheap META: **SPS-66** data-deletion page.
3. Leave SPS-67 parked until un-park criteria above.
