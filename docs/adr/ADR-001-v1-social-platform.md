# ADR-001: v1.0 Social Platform — LinkedIn

**Date**: 2026-05-31
**Status**: Accepted
**Deciders**: Product / Engineering

---

## Context

v1.0 requires real OAuth and **synchronous publish** to **one** platform from the Android app. We must lock the platform before building `integrations/` adapters.

Candidates evaluated:

| Platform | Pros | Cons |
|----------|------|------|
| **LinkedIn** | Strong B2B fit for SaaS demo; documented Share API; OAuth 2.0 | App review for production; member vs organization posts |
| **X (Twitter)** | Familiar for social tools | API pricing/tier changes; stricter app approval |
| **Facebook** | Large audience | Page vs user complexity; Meta app review |

## Decision

**LinkedIn** is the v1.0 integration platform.

- OAuth 2.0 authorization code flow for member posting (UGC Posts API / Share API as appropriate for app tier).
- One connected account per user in v1.0.
- Publish is **on-demand** via `POST /posts/:id/publish` (sync HTTP), not BullMQ.

## Rationale

- Aligns with a professional / B2B positioning for a learning SaaS codebase.
- Single adapter boundary is easier to test (mock HTTP) before adding X or others in v1.2+.
- Documented developer program and stable REST patterns.

## Consequences

- **Positive**: Clear v1 scope; Flutter OAuth via Custom Tabs; one `LinkedInPublisherAdapter`.
- **Negative**: LinkedIn app registration and token scopes required before demo; not representative of consumer social (X/TikTok).

## Alternatives considered

- **X (Twitter)** — deferred to v1.2; evaluate API access tier at that time.
- **Mock-only publish** — rejected for v1.0; user requested real OAuth demo.

## References

- [LinkedIn Marketing Developer Platform](https://learn.microsoft.com/en-us/linkedin/marketing/)
- [`docs/features/integrations.md`](../features/integrations.md)
