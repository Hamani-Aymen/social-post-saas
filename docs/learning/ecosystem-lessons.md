# Ecosystem Lessons — External Nest Patterns

> Patterns borrowed from public and prior NestJS work without breaking our learning phase gates.

---

## Public reference: ecommerce-store-api

[raouf-b-dev/ecommerce-store-api](https://github.com/raouf-b-dev/ecommerce-store-api) is a **public** NestJS modular-monolith used here as an **engineering reference** (not a package dependency and not an integration partner of this product).

| Strength | Apply here | Phase |
|----------|------------|-------|
| `PRODUCT_ROADMAP` / `FEATURE_CATALOG` style | `docs/product/` | Now |
| Hexagonal / DDD module boundaries | ADR-003, backend modules | v0.2 |
| `Result` + structured errors (via prior Nest practice) | ADR-002 | v0.2 |
| Governance Definition of Done | `docs/ai/GOVERNANCE.md` | Now |
| Architecture tests | Consider after v1.0 | v1.1+ |
| SAGA + idempotency ideas | Publish pipeline | Phase 3 / v1.1 |

**Do not copy yet:** Full observability stack, BullMQ, Redis idempotency (Phase 3 gate).

---

## Prior Nest practice (unnamed)

Useful habits from earlier Nest projects (kept generic on purpose):

| Strength | Apply here | Phase |
|----------|------------|-------|
| ADRs + incident postmortems | `docs/adr/`, `docs/operational/incidents/` | Now |
| Strict env validation | `backend` config module | v0.2 |
| Hard ban on agent deploy/migrate | Human-only git commits/pushes | Now |

**Do not copy:** Express + webpack layout; vendor-ERP-specific integration styles.

---

## social-post-saas unique strength

**Learning-first phase gates** in [`learning-roadmap.md`](../roadmaps/learning-roadmap.md). Product roadmap must reference these gates so we ship demos without skipping fundamentals.

---

## Reading order (half day)

1. Our [`PRODUCT_ROADMAP.md`](../product/PRODUCT_ROADMAP.md)
2. [ecommerce-store-api README](https://github.com/raouf-b-dev/ecommerce-store-api) (“what this is” + limits)
3. Our ADRs 002–003 and [`docs/ai/GOVERNANCE.md`](../ai/GOVERNANCE.md)
