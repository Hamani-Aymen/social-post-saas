# SRE & SLOs — Reliability Targets

> **Trio nav**: You are in `operational/` (DevOps playbooks).
> For SRE theory (SLI/SLO/SLA definitions, error budget concept) → [`learning/resilience.md`](../learning/resilience.md)
> For health probe implementation → [`operational/ci-cd-architecture.md`](./ci-cd-architecture.md)
> For performance rules → [`reference/performance.md`](../reference/performance.md)

---

## 1. Definitions

| Term | Definition | Our scope |
|---|---|---|
| **SLI** (Service Level Indicator) | A specific, measurable metric about system behavior | HTTP error rate, p95 latency |
| **SLO** (Service Level Objective) | Our internal target for an SLI | 99.9% success rate over 30 days |
| **Error Budget** | 100% − SLO = acceptable failure allowance | 0.1% = ~43 min/month |
| **SLA** | External commitment to users (contractual) | Not defined yet — deferred to billing phase |

---

## 2. Phase 2 SLI Targets

These are the metrics we monitor starting in Phase 2. No alerting infrastructure needed yet — manual review during development.

| SLI | Target | Measurement source |
|---|---|---|
| HTTP success rate (`2xx` / total) | ≥ 99% | PM2 access logs |
| P95 response time (all endpoints) | < 300ms | PM2 request duration logs |
| P95 response time (`POST /posts`) | < 150ms | PM2 request duration logs |
| DB query duration (P95) | < 50ms | `pg_stat_statements` avg_ms |
| Auth endpoint error rate | < 0.5% | PM2 error logs |

---

## 3. Phase 3+ SLI Targets (Future)

When Redis and background jobs are live:

| SLI | Target |
|---|---|
| Job queue processing latency (P95) | < 5s from schedule time |
| Dead Letter Queue size | < 5 items at any time |
| Job failure rate | < 1% of total attempts |
| Post publish success rate per platform | ≥ 98% |

---

## 4. The Error Budget in Practice

If Phase 3 SLO is "99.9% post publish success":
- Monthly budget: 0.1% × (total posts) failures
- If a Twitter API outage causes 0.05% failures → budget is half spent
- If another incident happens the same month → budget exhausted → freeze risky deployments

We don't formally enforce error budgets until Phase 4 (observability infrastructure required). This section documents the *intent* so it's built into future decisions.

---

## 5. Alerting Philosophy (Phase 4)

Alert on **symptoms, not causes**:
- ✅ Alert when: error rate > 1% for 5 minutes
- ❌ Don't alert when: Redis memory usage > 60%

The former is something a user experiences. The latter may be perfectly normal. SRE philosophy: stay focused on user-impacting signals.

---

## 📚 Sources & References

| Resource | Link |
|---|---|
| *Site Reliability Engineering* — Google (free online) | https://sre.google/sre-book/table-of-contents/ |
| *The SRE Workbook* — Google (free online) | https://sre.google/workbook/table-of-contents/ |
| SRE Book — Chapter 4 "Service Level Objectives" | https://sre.google/sre-book/service-level-objectives/ |
| "SLIs, SLOs, SLAs" — Atlassian explainer | https://www.atlassian.com/incident-management/kpis/sla-vs-slo-vs-sli |
| "Error Budgets" — Google SRE Workbook | https://sre.google/workbook/implementing-slos/ |
