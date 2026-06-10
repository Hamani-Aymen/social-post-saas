# Feature: Social Integrations (v1.0)

> OAuth connect + **synchronous publish** to LinkedIn ([`ADR-001`](../adr/ADR-001-v1-social-platform.md)).

---

## Scope v1.0

| Capability | In scope |
|------------|----------|
| LinkedIn OAuth connect / disconnect | Yes |
| One connected account per user | Yes |
| Publish now (`POST /posts/:id/publish`) | Yes, sync HTTP |
| Scheduled publish (BullMQ) | No → v1.1 / Phase 3 |
| Second platform | No → v1.2 |

---

## API (planned)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/v1/integrations/connected` | List connected platforms |
| `POST` | `/api/v1/integrations/linkedin/connect` | Start OAuth |
| `GET` | `/api/v1/integrations/linkedin/callback` | OAuth callback |
| `DELETE` | `/api/v1/integrations/linkedin` | Disconnect |
| `POST` | `/api/v1/posts/:id/publish` | Publish to LinkedIn |

---

## Module layout

```
backend/src/modules/integrations/
  domain/
    repositories/social-account.repository.ts
    errors/
  application/
    use-cases/connect-linkedin.use-case.ts
    use-cases/publish-post.use-case.ts
  secondary-adapters/
    prisma-social-account.repository.ts
    linkedin/linkedin-oauth.client.ts
    linkedin/linkedin-publisher.adapter.ts
  primary-adapters/
    integrations.controller.ts
    dto/
```

---

## Publish flow (sync)

```mermaid
sequenceDiagram
  participant App as FlutterApp
  participant API as NestAPI
  participant DB as PostgreSQL
  participant LI as LinkedInAPI

  App->>API: POST /posts/:id/publish
  API->>DB: Load Post + PostTarget + tokens
  API->>LI: Create UGC post
  LI-->>API: platformPostId or error
  API->>DB: Update status PUBLISHED or FAILED
  API-->>App: PostResponse
```

---

## Flutter v1.0

- Connect LinkedIn (Custom Tabs / WebView)
- Post detail: Publish button, show `PostTarget` status and `errorMessage`

---

## Configuration

Environment variables (document in backend `.env.example`):

- `LINKEDIN_CLIENT_ID`
- `LINKEDIN_CLIENT_SECRET`
- `LINKEDIN_REDIRECT_URI`

---

## Testing

- Unit: `PublishPostUseCase` with mocked `LinkedInPublisherAdapter`
- E2E: auth + publish with HTTP mock (nock or similar)
