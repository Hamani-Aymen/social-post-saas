# Versioning — API, App, and Releases

> Semver for the **product** (monorepo). Companion: [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md).
> MVP scope: [`SCOPE.md`](./SCOPE.md).

---

## 1. Semantic versioning

We use [Semantic Versioning](https://semver.org/) at the **repository** level:

| Bump | When |
|------|------|
| **MAJOR** | Breaking API contract, incompatible DB migration without upgrade path, auth model change |
| **MINOR** | New features backward-compatible (new endpoints, new app screens) |
| **PATCH** | Bug fixes, docs-only, internal refactors with no contract change |

Current package versions:

- Root `package.json`: tracks monorepo tooling (e.g. `0.1.0`)
- `backend/package.json`: may align with API releases
- Flutter `pubspec.yaml` (from v0.2): `version: 0.2.0+1` style (`version+build`)

---

## 2. Product versions vs git tags

| Product label | Typical git tag | Meaning |
|---------------|-----------------|---------|
| v0.1 | `v0.1.0` | API baseline documented |
| v0.2 | `v0.2.0` | API polish + Android CRUD demo |
| v1.0 | `v1.0.0` | **MVP wedge A:** OAuth + sync multi-platform video publish (Facebook, Instagram, TikTok) |

Tags are created by humans during release (see [`operational/release-management.md`](../operational/release-management.md)).

---

## 3. API versioning

- HTTP routes use URI versioning: `/v1/...` (see NestJS controllers).
- **Breaking changes** require a new major API version (`/v2`) or a documented deprecation window.
- Breaking examples:
  - Removing or renaming fields on public DTOs
  - Changing auth scheme
  - Changing pagination response shape

Non-breaking examples:

  - Adding optional JSON fields
  - New endpoints under `/v1`

Document breaking changes in `CHANGELOG.md` under **Changed** with migration notes.

---

## 4. Database migrations

- Prisma migrations ship with the API version that requires them.
- Never run production migrations from automation — see `AGENTS.md` and phi-api incident learnings.
- A **MINOR** release may include migrations; document upgrade steps in CHANGELOG.

---

## 5. Flutter / Android builds

- **Build number** (`+N` in pubspec) increments per store/upload.
- **Version name** aligns with product roadmap (e.g. `0.2.0` for v0.2 demo APK).
- v0.2 target: internal APK only (no Play Store requirement).

---

## 6. Changelog discipline

Every merged feature batch updates [`CHANGELOG.md`](../../CHANGELOG.md) under `[Unreleased]`:

- **Added** — new capabilities
- **Changed** — behavior or contract shifts
- **Fixed** — bugs
- **Deprecated** — soon-to-remove APIs

On release, move `[Unreleased]` to a dated version section.
