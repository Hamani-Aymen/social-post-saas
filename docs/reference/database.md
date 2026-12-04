# Database — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For the theory (zero-downtime migrations, N+1, connection pooling) → [`learning/database.md`](../learning/database.md)
> For Prisma-specific migration procedures → [`roadmaps/database-roadmap.md`](../roadmaps/database-roadmap.md)

---

## 1. Migration Naming Convention

```
Format: YYYYMMDD_HHMMSS_<verb>_<description>

Examples:
  20260404_141500_create_posts
  20260410_090000_add_status_to_posts
  20260420_163000_create_index_posts_user_id
```

Verbs: `create`, `add`, `remove`, `rename`, `drop`, `create_index`, `drop_index`.

---

## 2. Safe Schema Change Checklist

Before running any schema migration in production:

```
Pre-migration:
  [ ] Reviewed the generated migration.sql for locking operations
  [ ] Tested on a production-sized data dump on staging
  [ ] Wrote a rollback migration (down script)
  [ ] Used CONCURRENTLY for any new indexes

Dangerous operations — require Expand/Contract instead of direct change:
  [ ] ALTER TABLE ADD COLUMN NOT NULL → add nullable first, backfill, then constrain
  [ ] DROP TABLE or DROP COLUMN → rename first, deploy, verify no usage, then drop
  [ ] ALTER TABLE RENAME → coordinate with all code references in same deploy

Post-migration:
  [ ] Run ANALYZE <table> to refresh query planner statistics
  [ ] Monitor slow query log for 30 minutes
  [ ] Verify response times on affected endpoints are unchanged
```

---

## 3. Index Policy

- Add indexes only when profiling shows a sequential scan on a frequently queried large table.
- Always use `CREATE INDEX CONCURRENTLY` — never without it on a live table.
- After adding an index, run `EXPLAIN ANALYZE` on the target query to confirm it's being used.
- Review unused indexes monthly using `pg_stat_user_indexes`. Remove any with `idx_scan = 0` after 30 days in production.

**Required indexes for Phase 2 (add if missing):**

- `posts(user_id)` — used by all user-scoped post list queries
- `posts(status)` — used by scheduled post queries
- `posts(created_at DESC)` — used by paginated post lists

---

## 4. Connection Pool Sizing

```
Max Pool Size per app process = (DB server CPU cores × 2 + 1) ÷ number of app workers

Example: 2-core DB, 2 PM2 workers:
  Total max = (2×2)+1 = 5
  Per worker = 5 ÷ 2 = 2 connections each
```

Set in `PrismaService` initialization or database URL:

```
DATABASE_URL="postgresql://...?connection_limit=2&pool_timeout=5"
```

---

## 5. Query Rules

- **Never `SELECT *`** on tables with > 10 columns. Enumerate all needed fields explicitly.
- **Always paginate** list endpoints. No unlimited `findMany()` calls in production endpoints.
- **Eager-load relationships** in the same query (e.g., Prisma `include`) rather than issuing one query per item.
- **Transactions** are required for any operation that spans multiple table writes.

---

## 6. Prisma-Specific Rules

- Never call `PrismaClient` directly in controllers or use cases. All DB access goes through Repository classes.
- Repository method signatures return Domain Entities or `null` — never raw `Prisma.*` types.
- Always run `npm run db:generate` after modifying `schema.prisma` before committing.
- CI runs `postinstall` → `prisma generate` on `npm ci`, plus an explicit `db:generate` step before `validate:all`.
- Review the generated `migration.sql` before running it — Prisma's auto-generated SQL may not use `CONCURRENTLY` for indexes.
