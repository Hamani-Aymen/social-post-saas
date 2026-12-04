# ADR-003: Hexagonal Folder Names (primary / secondary adapters)

**Date**: 2026-05-31
**Status**: Accepted
**Deciders**: Engineering Team

---

## Context

Modules used `presentation/` and `infrastructure/`, which is common in NestJS tutorials but does not spell out the dependency direction as clearly as hexagonal terminology used in public Nest modular monoliths such as [ecommerce-store-api](https://github.com/raouf-b-dev/ecommerce-store-api).

With only three bounded contexts (`auth`, `users`, `posts`), renaming now is low cost; delaying until `integrations/` and Flutter v1 would multiply churn.

## Decision

Rename per module:

| Before | After |
|--------|--------|
| `presentation/` | `primary-adapters/` |
| `infrastructure/` | `secondary-adapters/` |
| `application/`, `domain/` | unchanged |

Do **not** introduce a `core/` parent folder yet; keep flat `domain/` and `application/` under each module.

## Rationale

- Incoming drivers (HTTP) vs outgoing adapters (DB, APIs) are obvious to new contributors.
- Matches [ecommerce-store-api](https://github.com/raouf-b-dev/ecommerce-store-api) hexagonal docs and [`docs/reference/backend-nestjs.md`](../reference/backend-nestjs.md).

## Consequences

- **Positive**: Consistent with public Nest hexagonal practice; easier onboarding.
- **Negative**: One-time import path updates across modules and tests.

## References

- [ecommerce-store-api](https://github.com/raouf-b-dev/ecommerce-store-api) architecture docs (hexagonal / DDD)
