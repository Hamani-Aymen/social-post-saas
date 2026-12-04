# ADR-004: Flutter State Management — Bloc/Cubit

**Date**: 2026-06-20
**Status**: Accepted
**Deciders**: Product owner (2026-06-20 chat), Engineering Team

---

## Context

The v0.2 Android shell needs a single, consistent state-management approach. An earlier agent session introduced **Riverpod** without owner approval; it appeared in docs and a stashed Flutter prototype but was never a deliberate product decision.

The backend follows docs-first governance: architectural choices are recorded in ADRs before agents treat them as fixed ([`GOVERNANCE.md`](../ai/GOVERNANCE.md), [`AGENTS.md`](../../AGENTS.md)). The Flutter app must follow the same rule.

## Decision

1. **Primary state management**: [`flutter_bloc`](https://pub.dev/packages/flutter_bloc) with **Cubit** for feature-scoped flows (auth, posts list).
2. **Placement**: Cubits live under `features/<feature>/presentation/` (e.g. `auth_cubit.dart`, `posts_cubit.dart`).
3. **Local UI state**: `StatefulWidget` + `setState` is allowed for ephemeral screen state (form fields, loading flags on a single screen) when it does not cross features.
4. **Agents must not** introduce Riverpod, Provider, GetX, or a second global state library without a new ADR and owner approval.

## Rationale

- Owner explicitly chose **Bloc** over Riverpod (2026-06-20).
- Bloc/Cubit maps cleanly to feature-first folders and testable state transitions.
- Cubit is sufficient for v0.2 CRUD flows; full `Bloc` + event classes can be added when flows grow (e.g. OAuth redirect handling in v1.0).

## Consequences

- **Positive**: One documented stack; widget tests can wrap `BlocProvider`; aligns with backend “decision before code” discipline.
- **Negative**: Slightly more boilerplate than Riverpod for DI. **Implementation detail (ADR-009):** Cubits call **use cases**; DI via **get_it** composition root — not `RepositoryProvider` (SPS-8 prototype per superseded ADR-005).

## Alternatives considered

| Option        | Rejected because                                     |
| ------------- | ---------------------------------------------------- |
| Riverpod      | Not owner-chosen; was agent-assumed from stash       |
| Provider only | Less structure for async flows; owner preferred Bloc |
| setState only | Does not scale to v1.0 OAuth/publish multi-step UX   |
| GetX          | Not aligned with project learning goals; magic DI    |

## Implementation

- `frontend/pubspec.yaml` — `flutter_bloc` (not `flutter_riverpod`)
- `features/auth/presentation/auth_cubit.dart`
- `features/posts/presentation/posts_cubit.dart`
- Cubits receive use cases via constructor (resolved from get_it per [ADR-009](./ADR-009-flutter-client-stack-v1-ready.md))
- SPS-8 prototype used `MultiRepositoryProvider` — migrate per ADR-009; do not extend that pattern

## References

- [`docs/reference/frontend-flutter.md`](../reference/frontend-flutter.md)
- [Bloc library documentation](https://bloclibrary.dev/)
