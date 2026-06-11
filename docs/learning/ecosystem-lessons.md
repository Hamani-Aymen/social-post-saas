# Ecosystem Lessons — Sibling Repos in `c:\dev\`

> What to borrow from **phi-api**, **crm-api**, and **ecommerce-store-api** without breaking our learning phase gates.

---

## phi-api

| Strength | Apply here | Phase |
|----------|------------|-------|
| ADRs + incident postmortems | `docs/adr/`, `docs/operational/incidents/` | Now |
| Strict env validation docs | `backend` config module | v0.2 |
| Multi-site deployment patterns | Reference only (single-tenant SaaS for now) | — |
| Hard ban on agent deploy/migrate | Already in spirit; keep human-only git | Now |

**Do not copy:** Express + webpack layout; SAP-specific integration style.

---

## crm-api / ecommerce-store-api

| Strength | Apply here | Phase |
|----------|------------|-------|
| `PRODUCT_ROADMAP` / `FEATURE_CATALOG` | `docs/product/` | Now |
| `primary-adapters` / `secondary-adapters` | ADR-003, backend modules | v0.2 |
| `Result` + `AppError` | ADR-002 | v0.2 |
| Cache decorator with DB fallback | Permission-style repos | Phase 3 |
| Governance Definition of Done | `docs/ai/GOVERNANCE.md` | Now |
| Architecture tests (`test:arch`) | Consider after v1.0 | v1.1+ |
| SAGA + idempotency (ecommerce) | Publish pipeline | Phase 3 / v1.1 |

**Do not copy yet:** Full observability stack, BullMQ, Redis idempotency (Phase 3 gate).

---

## social-post-saas unique strength

**Learning-first phase gates** in [`learning-roadmap.md`](../roadmaps/learning-roadmap.md). Product roadmap must reference these gates so we ship demos without skipping fundamentals.

---

## Reading order (half day)

1. Our [`PRODUCT_ROADMAP.md`](../product/PRODUCT_ROADMAP.md)
2. ecommerce README “Review in 5 minutes”
3. phi-api `docs/adr/ADR-009`
4. crm `RedisPermissionRepository` (cache fallback pattern)
