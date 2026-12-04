# Database — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For implementation rules (migration checklist, index policy, pool sizing) → [`reference/database.md`](../reference/database.md)
> For Prisma-specific migration procedures → [`roadmaps/database-roadmap.md`](../roadmaps/database-roadmap.md)

---

## 1. Why PostgreSQL?

PostgreSQL is a relational, ACID-compliant database. For a social posting SaaS, the key guarantees it provides:

| Requirement | Why PostgreSQL |
|---|---|
| Complex relationships (User → Post → SocialAccount) | Foreign keys + JOIN queries |
| Data integrity | ACID transactions prevent partial writes |
| Exactness | No eventual consistency surprises (unlike NoSQL) |
| Ownership of data | We own all data in this DB; it's not a read replica of someone else's system |

**Alternative considered: MongoDB**
Document DBs are excellent for high-write, schemaless data. This project doesn't have that profile. Our data has well-defined relationships and requires consistent reads after writes (e.g., after scheduling a post, the user must immediately see it as "Scheduled"). PostgreSQL's consistency guarantees are worth the schema discipline.

---

## 2. Zero-Downtime Migrations — The Expand/Contract Pattern

The most dangerous operation in a production database is changing the schema while the application is running. A naive `ALTER TABLE ADD COLUMN NOT NULL` on a large table locks the entire table, blocking all reads and writes until the migration completes. For a table with 10M rows, this lock can last minutes — causing complete API downtime.

**The Expand/Contract pattern solves this with 3 phases:**

### Phase 1: Expand (Backward-Compatible Change)
Add the new structure in a backward-compatible way. The old code still works.

```sql
-- Safe: adding a nullable column never locks the table
ALTER TABLE posts ADD COLUMN platform_post_id VARCHAR(100);
```

Deploy the migration. The application continues without interruption.

### Phase 2: Migrate Data (Backfill)
Populate existing rows with correct data in small batches to avoid long-running transactions:

```sql
-- Never do this in one transaction on large tables:
UPDATE posts SET platform_post_id = 'UNKNOWN' WHERE platform_post_id IS NULL;

-- Do this in batches:
UPDATE posts SET platform_post_id = 'UNKNOWN'
WHERE id IN (SELECT id FROM posts WHERE platform_post_id IS NULL LIMIT 1000);
-- Repeat until 0 rows affected
```

### Phase 3: Contract (Add the Constraint)
Once all rows are populated, add the NOT NULL constraint:

```sql
ALTER TABLE posts ALTER COLUMN platform_post_id SET NOT NULL;
```

By Phase 3, this is instantaneous — no rows violate the constraint, so PostgreSQL doesn't need to scan the table.

---

## 3. Index Economics — When to Add, When to Remove

An index is a sorted copy of specific column data that PostgreSQL maintains alongside the main table. Indexes make `SELECT` queries faster by avoiding full table scans.

**The cost**:
- Every `INSERT`, `UPDATE`, `DELETE` must update every index on that table.
- Indexes consume RAM (the query planner loads them into shared_buffers).
- Too many indexes → slow writes, wasted RAM, longer backup times.

**The rule**: Only add an index when profiling shows a sequential scan on a large table for a frequently-run query.

```sql
-- Detect sequential scans in real traffic using pg_stat_user_tables:
SELECT relname, seq_scan, idx_scan
FROM pg_stat_user_tables
ORDER BY seq_scan DESC;

-- Detect unused indexes (never scanned after last stats reset):
SELECT indexname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0;
```

**Always create indexes concurrently** (non-blocking):
```sql
-- Blocks all writes:  ❌
CREATE INDEX idx_posts_user_id ON posts(user_id);

-- No table lock:  ✅
CREATE INDEX CONCURRENTLY idx_posts_user_id ON posts(user_id);
```

---

## 4. The N+1 Query Problem

The most common performance bug in ORMs. It occurs when you load a list of items, then run one query per item for related data:

```typescript
// N+1: 1 query to fetch posts + N queries (one per post) to fetch user
const posts = await db.posts.findMany();
for (const post of posts) {
  const user = await db.users.findUnique({ where: { id: post.userId } }); // N queries!
}
```

**Solution**: Eager-load the relationship in a single JOIN query:
```typescript
// 1 query: JOIN posts + users
const posts = await db.posts.findMany({ include: { user: true } });
```

Detection: Enable query logging and look for repeated identical queries with different ID parameters.

---

## 5. Connection Pooling

PostgreSQL handles each connection as a separate OS process. Too many connections = memory exhaustion → DB crash.

**Connection pool sizing formula** (Postgres contributor recommendation):
```
Max Pool Connections = (Number of DB server CPU cores × 2) + 1
```

Example: 2-core DB server → max 5 connections total. Divide this by the number of application workers.

**Why this matters for us**: In PM2 cluster mode with 4 workers, each worker independently managing 5 connections = 20 connections against a 2-core DB server (recommended max: 5). This will cause connection queue buildup and latency spikes.

Solution: Use a connection pooler like `pgBouncer` that sits in front of PostgreSQL and multiplexes many application connections into a few actual DB connections.

---

## 6. Transactions — Atomicity for Complex Operations

A transaction groups multiple operations so they either all succeed or all fail. Critical for operations that must be consistent:

```
When a user publishes 3 posts simultaneously:
  BEGIN TRANSACTION
    INSERT into posts (post 1)     ← If any fails,
    INSERT into posts (post 2)     ← ALL three are
    INSERT into posts (post 3)     ← rolled back
  COMMIT
```

Without transactions, a partial failure (posts 1 and 2 inserted, post 3 throws) leaves corrupt state.

**Prisma transactions**: Use `prisma.$transaction([...])` for related operations that must be atomic.

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Designing Data-Intensive Applications* — Kleppmann | Chapters 2–4 | The best explanation of why relational databases make the guarantees they make |
| *Use The Index, Luke* — Markus Winand (free online) | Parts 1–3 | How database indexes actually work, written for developers |
| *PostgreSQL: Up and Running* — Regina Obe & Leo Hsu | Chapters 1–6 | Practical PostgreSQL administration |

### Videos
| Video | Link | Why |
|---|---|---|
| "Database Indexes Explained" — ByteByteGo | https://www.youtube.com/watch?v=-qNSXK7s7_w | Visual index mechanics |
| "How DB Indexes Work" — Hussein Nasser | https://www.youtube.com/watch?v=HubezKbFL7E | Goes beyond ByteByteGo — covers B-trees and page reads |
| "ACID Transactions" — ByteByteGo | https://www.youtube.com/watch?v=pomxJOFVcQs | The atomicity/consistency/isolation/durability guarantees |
| "N+1 Query Problem" — Ben Awad | https://www.youtube.com/watch?v=uCbFMZYQbxE | Demonstrates the bug and solution visually |

### Articles
| Article | Link |
|---|---|
| "PostgreSQL Don't Do This" — PostgreSQL Wiki | https://wiki.postgresql.org/wiki/Don%27t_Do_This |
| "Expand/Contract Pattern" — Martin Fowler | https://martinfowler.com/bliki/ParallelChange.html |
| "Safe Schema Migrations" — Brandur Leach | https://brandur.org/postgres-table-rename |
| "Connection Pooling" — Supabase Blog | https://supabase.com/blog/supabase-pgbouncer |

### Official Docs
| Resource | Link |
|---|---|
| PostgreSQL — CREATE INDEX CONCURRENTLY | https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY |
| PostgreSQL — pg_stat_statements | https://www.postgresql.org/docs/current/pgstatstatements.html |
| Prisma — Migrations | https://www.prisma.io/docs/concepts/components/prisma-migrate |
| Prisma — Transactions | https://www.prisma.io/docs/concepts/components/prisma-client/transactions |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version | Migration guide if upgrading |
|---|---|---|
| PostgreSQL | v15.x | https://www.postgresql.org/docs/current/upgrading.html |
| Prisma | v6.x | https://www.prisma.io/docs/guides/migrate/upgrading-versions |

> [!NOTE]
> Prisma changed its connection URL format and adapter API between v5 and v6. If upgrading Prisma, re-verify the `datasource` block in `schema.prisma` and the `PrismaService` initialization against the official migration guide above.
