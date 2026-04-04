## Learning Roadmap – social-post-saas

This document is the **ground truth** for how this codebase evolves and why.
It defines the 8-week phased learning plan: every feature added, every architectural decision made, and every refactor done must trace back to the phase it belongs to.

**Agents and contributors MUST read this before planning any change.**
Any feature introduced too early (e.g., Redis caching in Phase 1, Kubernetes in Phase 2) is a violation of this plan and should be rejected.

---

## 🧠 Core Learning Rule

> ⚖️ **Breadth first → then depth.**

Scratch every major concept lightly, apply it, then deepen in cycles.
Do not master one topic in isolation before touching others.

### The 30/30/40 Rule

When learning or implementing any concept:

- **30%** – learning (reading, watching, understanding)
- **30%** – coding (applying the concept)
- **40%** – thinking & redesigning (asking: why? what are the trade-offs? what would break at scale?)

Most engineers (and agents) skip the last 40%. Don't.

---

## 🚫 Rules for Agents and Contributors

**You MUST NOT introduce these before their phase:**

| What                              | Allowed from |
|-----------------------------------|--------------|
| Redis caching                     | Phase 3      |
| Background job queues (BullMQ)    | Phase 3      |
| Horizontal scaling / stateless design | Phase 3  |
| Event-driven architecture         | Phase 4      |
| Message brokers                   | Phase 4      |
| Microservices                     | Phase 4+     |
| Kubernetes / container orchestration | Never in this plan |
| Event sourcing                    | Never in this plan |
| Pagination / DB indexing          | Phase 2      |
| Rate limiting                     | Phase 2      |
| Centralized error handler         | Phase 1 ✅   |

**You MUST NOT:**

- Watch / read everything before building. Build first, read to reinforce.
- Introduce overlapping or competing libraries without documentation.
- Bypass module boundaries to "move faster".

---

## 🗓 Phases

### Phase 1 – Foundation Sweep (Weeks 1–2)

**Goal**: Understand the landscape at a surface level and build a clean, working foundation.

**Topics touched (not mastered):**

- REST API design
- Authentication (JWT basics)
- Database modeling
- Clean architecture basics (domain / application / infrastructure / presentation)

**What to build:**

- `UsersModule` (create user, get by ID)
- `AuthModule` (register, login with JWT, logout)
- `PostsModule` completed (full CRUD, protected by JWT)
- PostgreSQL connected via the chosen ORM
- Global exception filter (consistent error shape)
- Unit tests for critical use-cases

**What NOT to add yet:**

- ❌ Redis / caching
- ❌ Background jobs / queues
- ❌ Pagination (save for Phase 2)
- ❌ Rate limiting (save for Phase 2)
- ❌ Event-driven patterns
- ❌ Scalability considerations

**Learning materials for this phase:**

- ByteByteGo: REST API design
- Hussein Nasser: HTTP & REST basics
- Clean Architecture (5–6 chapters, no obsession)
- ByteByteGo: SQL vs NoSQL
- Hussein Nasser: How DB indexes work (awareness only — implement in Phase 2)

---

### Phase 2 – Real Backend Thinking (Weeks 3–4)

**Goal**: Make the API feel professional and production-realistic.

**Topics:**

- DB indexing
- Pagination (cursor-based or page/limit)
- Rate limiting
- Centralized logging
- Centralized error handling (if not done in Phase 1)
- Input validation improvements

**What to build:**

- Proper pagination on list endpoints
- DB indexes for common queries
- Centralized error handler (if not from Phase 1)
- Request logging (correlation IDs)
- Rate limiter (per-user or per-IP)

**Learning materials for this phase:**

- Hussein Nasser – DB internals
- ByteByteGo – Rate limiting
- AWS blog – Real scaling story

---

### Phase 3 – Scalability & Architecture (Weeks 5–6)

**Goal**: Make the API SaaS-ready in terms of performance patterns (not necessarily deployed at scale).

**Topics:**

- Caching (Redis)
- Horizontal scaling (stateless APIs)
- Load balancers (conceptual)
- Background jobs / queues (BullMQ)

**What to build:**

- `RedisModule` + `RedisService` (wrapped, not scattered)
- Caching for frequently-read endpoints
- Job queue for scheduled posts (enqueue, process, retry)
- Add PostTarget CRUD + workers (publishing coordination)
- Make the app stateless (no in-process state)

**Learning materials for this phase:**

- ByteByteGo – Caching
- ByteByteGo – Load balancing
- GOTO talk about scaling

---

### Phase 4 – Advanced Awareness (Weeks 7–8)

**Goal**: Understand advanced concepts at awareness level — not necessarily implement all of them.

**Topics (awareness, not full implementation):**

- Event-driven architecture
- Message brokers (Kafka, RabbitMQ – conceptual)
- Microservices trade-offs
- Observability: metrics, distributed tracing
- Monitoring: alerting, dashboards

**What to build (selective, based on what makes sense):**

- Structured logging with correlation IDs (if not done in Phase 2)
- Basic metrics endpoint (or integrate an observability tool conceptually)
- Discussion/docs around when to extract a microservice

---

## 📊 Weekly Structure

| Day          | Activity                          |
|--------------|-----------------------------------|
| Mon–Tue      | Watch 1–2 videos (no more)        |
| Wednesday    | Read 10–15 pages of a book        |
| Thursday     | Apply concept to the API          |
| Weekend      | Refactor + simulate a failure     |

---

## 🔥 Progress Check (every 2 weeks)

Ask yourself:

1. Can I explain my API architecture clearly?
2. Can I identify bottlenecks?
3. Can I simulate traffic problems?
4. Can I refactor cleanly?

If yes → growing correctly.

---

## 🎯 Final Goal

Don't try to become a "distributed systems expert."
Try to become an **engineer who understands trade-offs and builds clean systems.**

**Mental growth model:**

```
Level 1: CRUD Developer       ← where we started
Level 2: Backend Engineer     ← Phase 1–2
Level 3: System Thinker       ← Phase 3–4
Level 4: Architecture Designer ← beyond this plan
```

Right now you are moving **1 → 2 → 3**. Not 1 → 4 in 3 weeks.
