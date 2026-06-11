# Database Implementation Roadmap (Prisma)

> **Trio nav**: You are in `roadmaps/` (phase-gated plans).
> For database theory (zero-downtime migrations, N+1, pooling) → [`learning/database.md`](../learning/database.md)
> For database rules (migration checklist, index policy) → [`reference/database.md`](../reference/database.md)

---

## Phase 2 — Indexes & Safe Migrations (▶ CURRENT)

### What to do now

**1. Add Required Indexes**

Check if these exist. If not, create them using a Prisma migration:

```sql
-- In migration.sql (review before running)
CREATE INDEX CONCURRENTLY idx_posts_user_id ON posts(user_id);
CREATE INDEX CONCURRENTLY idx_posts_status ON posts(status);
CREATE INDEX CONCURRENTLY idx_posts_created_at ON posts(created_at DESC);
```

> [!CAUTION]
> After generating the migration with `npx prisma migrate dev --name add_post_indexes`, open the generated `.sql` file and **manually add `CONCURRENTLY`** before running in production. Prisma does not add it automatically.

**2. Review Slow Queries**

Enable `pg_stat_statements` on your PostgreSQL instance:
```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Then check weekly:
```sql
SELECT query, calls, round(mean_exec_time::numeric, 2) AS avg_ms
FROM pg_stat_statements
WHERE mean_exec_time > 50
ORDER BY mean_exec_time DESC
LIMIT 10;
```

**Phase 2 Checklist**:
- `[ ]` `idx_posts_user_id` index created and confirmed used by `EXPLAIN ANALYZE`
- `[ ]` `idx_posts_status` index created
- `[ ]` `pg_stat_statements` enabled on dev database
- `[ ]` Pagination tested with realistic data volume (>1000 rows)

---

## Phase 3 — Connection Pooling (⏳ Future)

When PM2 cluster mode is active (multiple Node workers), each Prisma instance will open its own pool. This can exhaust PostgreSQL's connection limit.

**Strategy: Add pgBouncer**

Configure the database URL to use pgBouncer in transaction mode:
```
DATABASE_URL="postgresql://user:pass@localhost:6432/db?pgbouncer=true&connection_limit=2"
```

> [!NOTE]
> `pgbouncer=true` in the URL disables Prisma features that are incompatible with transaction-mode pooling (e.g., interactive transactions). Test your use of `prisma.$transaction()` after enabling.

**Learning sources**:
- [Prisma — Connection Management](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [pgBouncer Documentation](https://www.pgbouncer.org/config.html)
- [Supabase — pgBouncer explainer](https://supabase.com/blog/supabase-pgbouncer)

---

## Migration Discipline — Prisma-Specific Rules

1. **Always review generated SQL** before running `prisma migrate dev`. Prisma may generate `ALTER TABLE` statements that lock your table.
2. **Never use `prisma migrate reset`** in production. Development only.
3. **Use `prisma migrate deploy`** in CI/CD — it applies pending migrations in order without regenerating.
4. For large data changes, write a standalone migration script and run it as a separate step from schema changes.

---

### 📌 Version Snapshot

| Technology | Version | Breaking changes to watch |
|---|---|---|
| Prisma | v7.x | https://www.prisma.io/docs/guides/migrate/upgrading-versions |
| PostgreSQL | v15.x | https://www.postgresql.org/docs/current/upgrading.html |

> [!NOTE]
> Prisma v7 requires driver adapters (`@prisma/adapter-pg` + `pg`) — the old `datasources.db.url` approach is **removed**. If you see a TypeScript error about `'datasources' does not exist`, run `npx prisma generate` and switch to the `adapter` constructor property in `PrismaService`. Re-verify `PrismaService` initialization against the [Prisma v7 upgrade guide](https://www.prisma.io/docs/guides/migrate/upgrading-versions).
