# Governance and Quality Gates

Lightweight controls for human and AI-assisted development. Full agent rules remain in [`AGENTS.md`](../../AGENTS.md).

---

## 1. Definition of Done

A task is done only when:

1. Requested behavior is implemented.
2. Architecture constraints are preserved ([`learning/architecture.md`](../learning/architecture.md), [`backend-nestjs.md`](../reference/backend-nestjs.md), [`frontend-flutter.md`](../reference/frontend-flutter.md)).
3. Tests cover the change risk ([`testing.md`](../reference/testing.md)).
4. Documentation is updated (product roadmap checklists, feature docs, ADRs if needed).
5. `AGENTS_LOG.md` and `CHANGELOG.md` `[Unreleased]` are updated for non-trivial work.

---

## 2. Quality gates

### Gate A — Scope

- In-scope / out-of-scope from [`SCOPE.md`](../product/SCOPE.md) — **no assumptions** beyond owner-defined scope.
- Product version from [`PRODUCT_ROADMAP.md`](../product/PRODUCT_ROADMAP.md) identified.
- Learning phase gate from [`learning-roadmap.md`](../roadmaps/learning-roadmap.md) respected.

### Gate B — Architecture and security

- Module boundaries and adapter naming per ADR-003.
- Result / `AppError` for expected failures (ADR-002).
- Flutter: state management per **ADR-004**; client stack per **ADR-009** (supersedes ADR-005); no new frontend libraries without ADR.
- Secrets not committed; auth per [`security.md`](../reference/security.md).

### Gate C — Verification (zero issues)

- **`npm run verify:backend`** passes from repo root before PR (format, lint, typecheck, architecture, circular deps, tests).
- `.dependency-cruiser-known-violations.json` must remain **`[]`**.
- Tests run at appropriate level (unit / e2e); new failure modes have assertions.

### Gate D — Review readiness

- PR explains what and why.
- Rollback noted for medium/high-risk changes.

---

## 3. Traceability

For non-trivial changes:

`Requirement → Implementation → Tests → Evidence`

Minimum evidence:

1. Files changed (summary).
2. Test commands run and outcomes.
3. Residual risks.

---

## 4. ADR governance

### Superseded ADRs

A superseded ADR receives **exactly one edit, ever:**

1. Status → **Superseded by ADR-NNN**
2. One-line pointer at the top

**No other body edits** — deferred tables and rationale stay frozen as historical record.

When a later ADR resolves something deferred in a superseded ADR, the **new** ADR states that in its own text and references back. **Never edit the superseded ADR's body** (e.g. do not strike deferred rows in ADR-005 when ADR-007 accepts i18n).

### Accepted ADRs — light edit vs supersede

An **Accepted** ADR may receive a **light edit** when a downstream ADR invalidates one **implementation detail** without changing the **core decision** (example: ADR-004 Consequences noting get_it per ADR-009 while Bloc remains the decision).

If the **core decision** changes, **supersede** with a new ADR instead of amending in place.

---

## 5. Escalate to human when

- Ambiguous business rule with multiple valid implementations.
- Security or data-integrity concern.
- Crossing a learning phase gate without explicit approval.
- Platform list or MVP scope change without [`SCOPE.md`](../product/SCOPE.md) update (and ADR if architectural).
