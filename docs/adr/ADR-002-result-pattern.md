# ADR-002: Result Pattern and AppError

**Date**: 2026-05-31
**Status**: Accepted
**Deciders**: Engineering Team

---

## Context

Use cases returned `Result` via lightweight `ok`/`err` helpers and raw `Error`, forcing controllers to match `error.message` strings (fragile). Docs in `coding-standards.md` already described a richer pattern aligned with phi-api ADR-009.

## Decision

1. Introduce `AppError` base class with `isOperational`, `code`, and optional `httpStatus`.
2. Domain/application errors extend `AppError` (e.g. `PostNotFoundError`).
3. `Result<T, E extends AppError>` with `Result.ok(value)` and `Result.fail(error)`.
4. Controllers use `result.isFailure` and throw `HttpException` from `error.httpStatus` or a small mapper — no string matching on messages.
5. `HttpExceptionFilter` logs operational failures at **warn**, non-operational at **error**.

## Rationale

- Failure is explicit in types; refactors cannot silently break HTTP status mapping.
- Distinguishes expected business failures from bugs (alerting hygiene).

## Consequences

- **Positive**: Aligns code with docs; removes technical debt #2.
- **Negative**: Slightly more boilerplate per use case.

## Implementation

- `backend/src/common/domain/result.ts`
- `backend/src/common/domain/errors/app.error.ts`
- Module-specific errors under `domain/errors/`

## References

- [`docs/learning/error-handling.md`](../learning/error-handling.md)
- phi-api `ADR-009` (sibling repo)
