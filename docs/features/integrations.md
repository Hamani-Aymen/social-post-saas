# Feature: Social Integrations (v1.0)

> OAuth connect + **synchronous publish** for MVP wedge A.
> Scope authority: [`SCOPE.md`](../product/SCOPE.md) — **v1.0: Facebook Page only**.
> Readiness: [`DISCOVERY_CHECKLIST.md`](../product/DISCOVERY_CHECKLIST.md).

---

## Scope v1.0 (MVP — Facebook only)

| Capability | In scope |
|------------|----------|
| Facebook Page OAuth connect / disconnect | Yes |
| Publish video to Page (`POST /posts/:id/publish`) | Yes, sync HTTP |
| One Facebook Page per user (v1.0) | Yes — multi-Page TBD |
| Instagram / TikTok | No → v1.0.1 / v1.0.2 |
| Scheduled publish (BullMQ) | No → v1.1 / Phase 3 |
| Unified inbox (DMs, comments) | No → v1.2 |
| LinkedIn | No — ADR-001 superseded |

---

## API (target — implementation on later branch)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/v1/integrations/connected` | List connected platforms |
| `POST` | `/api/v1/integrations/facebook/connect` | Start Meta OAuth (FB Page) |
| `GET` | `/api/v1/integrations/facebook/callback` | OAuth callback |
| `DELETE` | `/api/v1/integrations/facebook` | Disconnect |
| `POST` | `/api/v1/integrations/instagram/connect` | Start Instagram OAuth |
| `GET` | `/api/v1/integrations/instagram/callback` | OAuth callback |
| `DELETE` | `/api/v1/integrations/instagram` | Disconnect |
| `POST` | `/api/v1/integrations/tiktok/connect` | Start TikTok OAuth |
| `GET` | `/api/v1/integrations/tiktok/callback` | OAuth callback |
| `DELETE` | `/api/v1/integrations/tiktok` | Disconnect |
| `POST` | `/api/v1/posts/:id/publish` | Publish to selected platform targets |

Exact path naming may change during implementation; platform list is fixed by [`SCOPE.md`](../product/SCOPE.md).

---

## Module layout (target)

```
backend/src/modules/integrations/
  domain/
    repositories/social-account.repository.ts
    ports/                          # PublisherPort, OAuthPort per platform
    errors/
  application/
    use-cases/connect-platform.use-case.ts
    use-cases/publish-post.use-case.ts
  secondary-adapters/
    prisma-social-account.repository.ts
    meta/                           # facebook + instagram adapters
    tiktok/
  primary-adapters/
    integrations.controller.ts
    dto/
```

> Stashed code may still show `linkedin/` adapters — treat as **discardable spike**, not product layout.

---

## Publish flow (sync, multi-target)

```mermaid
sequenceDiagram
  participant App as FlutterApp
  participant API as NestAPI
  participant DB as PostgreSQL
  participant Meta as MetaGraphAPI
  participant TT as TikTokAPI

  App->>API: POST /posts/:id/publish
  API->>DB: Load Post + PostTargets + tokens
  par Facebook target
    API->>Meta: Create Page video post
    Meta-->>API: platformPostId or error
  and Instagram target
    API->>Meta: Container + media_publish
    Meta-->>API: platformPostId or error
  and TikTok target
    API->>TT: Upload + publish video
    TT-->>API: platformPostId or error
  end
  API->>DB: Update each PostTarget status
  API-->>App: PostResponse with per-target status
```

---

## Flutter v1.0

- Connect Facebook / Instagram / TikTok (Custom Tabs / WebView per OAuth URL from API)
- Post detail: attach video, select platforms, **Publish**, show per-`PostTarget` status and `errorMessage`

---

## Configuration

Environment variables (document in backend `.env.example` when implemented):

- Meta: app ID, secret, redirect URIs (Facebook + Instagram scopes)
- TikTok: client key, secret, redirect URI
- Mock flags for local dev (per adapter)

---

## Testing

- Unit: `PublishPostUseCase` with mocked platform adapters (one failure should not block others if designed that way — confirm in implementation ADR)
- E2E: auth + publish with HTTP mock (nock or similar)

---

## Platform notes (MVP)

| Platform | API family | MVP asset |
|----------|------------|-----------|
| Facebook | Meta Graph API — Page feed/video | Video |
| Instagram | Meta Graph API — container + publish | Video / Reels |
| TikTok | TikTok Content Posting API | Video |

App Review / production access required for each platform before public launch.
