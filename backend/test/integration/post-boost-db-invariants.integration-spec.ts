/**
 * SPS-81 Slice 1.1 — ADR-014 DB invariants.
 *
 * Requires:
 * - RUN_DB_INTEGRATION=1
 * - Postgres up; URL from DATABASE_URL_TEST (preferred) or DATABASE_URL
 * - Host must be localhost/127.0.0.1
 * - DB name must match /test/i OR set SPS_INTEGRATION_ALLOW_DEV_DB=1
 *   (explicit opt-in: cleanup TRUNCATEs ALL rows in boost tables)
 * - Schema via `prisma migrate deploy` only (never db push)
 *
 * Harness creates `sps_runtime` (password from SPS_RUNTIME_PASSWORD) before migrate,
 * then asserts as that role. Admin is used only for cleanup + trigger proof.
 */
import { randomUUID } from 'crypto';
import { execSync } from 'child_process';
import * as path from 'path';
import {
  Prisma,
  PrismaClient,
  type MetaAdAccount,
  type Post,
  type PostBoost,
  type PostBoostResolutionAudit,
} from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const run = process.env.RUN_DB_INTEGRATION === '1';
const describeDb = run ? describe : describe.skip;

const RUNTIME_USER = 'sps_runtime';

type PgLikeError = {
  code?: string;
  message?: string;
  constraint?: string;
  meta?: { code?: string; driverAdapterError?: { cause?: PgLikeError } };
  cause?: PgLikeError;
};

function unwrapPgError(err: unknown): PgLikeError {
  const e = err as PgLikeError;
  return e?.meta?.driverAdapterError?.cause ?? e?.cause?.cause ?? e?.cause ?? e ?? {};
}

function assertSafeIntegrationDatabase(connectionString: string): void {
  const u = new URL(connectionString);
  const host = (u.hostname || '').toLowerCase();
  if (host !== 'localhost' && host !== '127.0.0.1') {
    throw new Error(`Integration tests refuse non-local host "${host}". Use localhost only.`);
  }
  const dbName = (u.pathname || '').replace(/^\//, '');
  const looksLikeTestDb = /test/i.test(dbName);
  const allowDev = process.env.SPS_INTEGRATION_ALLOW_DEV_DB === '1';
  if (!looksLikeTestDb && !allowDev) {
    throw new Error(
      `Integration tests refuse database "${dbName}". ` +
        `Use a DB name containing "test", or set SPS_INTEGRATION_ALLOW_DEV_DB=1 ` +
        `(acknowledges TRUNCATE of all boost / meta_ad_accounts rows).`,
    );
  }
}

function resolveAdminUrl(): string {
  const url = process.env.DATABASE_URL_TEST || process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL_TEST or DATABASE_URL is required when RUN_DB_INTEGRATION=1');
  }
  return url;
}

function runtimeDatabaseUrl(adminUrl: string, password: string): string {
  const u = new URL(adminUrl);
  u.username = RUNTIME_USER;
  u.password = password;
  return u.toString();
}

function createClient(connectionString: string): {
  prisma: PrismaClient;
  pool: Pool;
} {
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  return { prisma: new PrismaClient({ adapter }), pool };
}

type Seed = {
  userId: string;
  postId: string;
  adAccountId: string;
};

async function ensureRuntimeRole(adminPool: Pool, password: string): Promise<void> {
  // Utility statements (CREATE/ALTER ROLE) do not accept bind parameters.
  const litResult = await adminPool.query<{ l: string }>('SELECT quote_literal($1) AS l', [
    password,
  ]);
  const lit = litResult.rows[0]?.l;
  if (!lit) {
    throw new Error('quote_literal returned empty for sps_runtime password');
  }
  const existing = await adminPool.query(`SELECT 1 FROM pg_roles WHERE rolname = 'sps_runtime'`);
  if ((existing.rowCount ?? 0) === 0) {
    await adminPool.query(`CREATE ROLE sps_runtime LOGIN PASSWORD ${lit}`);
  } else {
    await adminPool.query(`ALTER ROLE sps_runtime WITH LOGIN PASSWORD ${lit}`);
  }
}

/**
 * Cleanup wipes ALL rows in boost-related tables (TRUNCATE).
 * Allowed only after assertSafeIntegrationDatabase (test DB or explicit opt-in).
 */
async function wipeBoostTables(admin: PrismaClient): Promise<void> {
  await admin.$executeRawUnsafe(`
    TRUNCATE TABLE
      "boost_idempotency_keys",
      "post_boost_resolution_audits",
      "post_boosts",
      "meta_ad_accounts"
    RESTART IDENTITY CASCADE
  `);
  await admin.$executeRawUnsafe(`
    DELETE FROM "Post"
    WHERE "userId" IN (
      SELECT "id" FROM "User" WHERE "email" LIKE 'boost-%@test.local'
    );
    DELETE FROM "User" WHERE "email" LIKE 'boost-%@test.local';
  `);
}

async function seedBase(prisma: PrismaClient): Promise<Seed> {
  const userId = randomUUID();
  const postId = randomUUID();
  const adAccountId = randomUUID();
  const now = new Date();

  await prisma.user.create({
    data: {
      id: userId,
      email: `boost-${userId}@test.local`,
      passwordHash: 'test-hash',
      createdAt: now,
      updatedAt: now,
    },
  });
  await prisma.post.create({
    data: {
      id: postId,
      content: 'boost invariant fixture',
      status: 'PUBLISHED',
      userId,
      createdAt: now,
      updatedAt: now,
    },
  });
  await prisma.metaAdAccount.create({
    data: {
      id: adAccountId,
      userId,
      metaAdAccountId: `act_${userId.slice(0, 8)}`,
      currency: 'USD',
      isSelected: true,
      createdAt: now,
      updatedAt: now,
    },
  });

  return { userId, postId, adAccountId };
}

function boostDefaults(seed: Seed, overrides: Record<string, unknown> = {}) {
  const now = new Date();
  return {
    id: randomUUID(),
    userId: seed.userId,
    postId: seed.postId,
    metaAdAccountId: seed.adAccountId,
    provisioningStatus: 'PENDING' as const,
    deliveryStatus: 'NONE' as const,
    occupiesSlot: true,
    dailySpendTargetMinor: 1000n,
    durationDays: 3,
    lifetimeBudgetMinor: 3000n,
    accountCurrencyAtCreate: 'USD',
    contractVersion: 1,
    requestFingerprint: `fp-${randomUUID()}`,
    promotionObjectId: '1298791169975478_1',
    promotionObjectSource: 'page_post',
    createdAt: now,
    updatedAt: now,
    progressAt: now,
    ...overrides,
  };
}

async function expectConstraintReject(
  fn: () => Promise<unknown>,
  expected: {
    sqlState?: string;
    constraint?: string | string[];
    messageIncludes?: string;
  },
): Promise<void> {
  let caught: unknown;
  try {
    await fn();
  } catch (err) {
    caught = err;
  }
  if (caught === undefined) {
    const label = Array.isArray(expected.constraint)
      ? expected.constraint.join('|')
      : (expected.constraint ?? expected.sqlState ?? expected.messageIncludes);
    throw new Error(`expected DB reject (${label}) but succeeded`);
  }
  const pg = unwrapPgError(caught);
  const blob = [
    pg.code,
    typeof pg.constraint === 'string' ? pg.constraint : JSON.stringify(pg.constraint),
    pg.message,
    JSON.stringify(pg),
    String(caught),
    (caught as Error)?.message,
    (() => {
      try {
        return JSON.stringify(caught);
      } catch {
        return '';
      }
    })(),
  ]
    .filter(Boolean)
    .join(' | ');

  if (expected.sqlState && pg.code !== expected.sqlState) {
    // Prisma may surface P2002/P2003 instead of raw SQLSTATE — accept either.
    const prismaCode = (caught as Prisma.PrismaClientKnownRequestError)?.code;
    const mappedOk =
      (expected.sqlState === '23505' && prismaCode === 'P2002') ||
      (expected.sqlState === '23503' && prismaCode === 'P2003') ||
      (expected.sqlState === '23514' && blob.includes('23514'));
    if (!mappedOk && !blob.includes(expected.sqlState)) {
      throw new Error(`expected SQLSTATE ${expected.sqlState}, got: ${blob}`);
    }
  }
  if (expected.constraint) {
    const names = Array.isArray(expected.constraint) ? expected.constraint : [expected.constraint];
    if (!names.some((name) => blob.includes(name))) {
      throw new Error(`expected constraint one of [${names.join(', ')}] in error, got: ${blob}`);
    }
  }
  if (
    expected.messageIncludes &&
    !blob.toLowerCase().includes(expected.messageIncludes.toLowerCase())
  ) {
    throw new Error(`expected message to include "${expected.messageIncludes}", got: ${blob}`);
  }
}

describeDb('[PostBoost DB invariants] ADR-014 Slice 1.1', () => {
  const adminUrl = resolveAdminUrl();
  assertSafeIntegrationDatabase(adminUrl);

  const runtimePassword = process.env.SPS_RUNTIME_PASSWORD || 'sps_runtime_local_harness_only';

  let admin: PrismaClient;
  let adminPool: Pool;
  let runtime: PrismaClient;
  let runtimePool: Pool;

  beforeAll(async () => {
    ({ prisma: admin, pool: adminPool } = createClient(adminUrl));
    await admin.$connect();

    await ensureRuntimeRole(adminPool, runtimePassword);

    execSync('npx prisma migrate deploy', {
      cwd: path.join(__dirname, '../..'),
      env: { ...process.env, DATABASE_URL: adminUrl },
      stdio: 'inherit',
    });

    // Re-apply GRANTs in case migrate ran before role existed on a prior attempt.
    await adminPool.query(`
      GRANT USAGE ON SCHEMA public TO sps_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "User" TO sps_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "Post" TO sps_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "meta_ad_accounts" TO sps_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "post_boosts" TO sps_runtime;
      GRANT SELECT, INSERT ON TABLE "post_boost_resolution_audits" TO sps_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "boost_idempotency_keys" TO sps_runtime;
      GRANT USAGE ON TYPE "PostBoostProvisioningStatus" TO sps_runtime;
      GRANT USAGE ON TYPE "PostBoostDeliveryStatus" TO sps_runtime;
      GRANT USAGE ON TYPE "PostBoostAuditResolvedBy" TO sps_runtime;
    `);

    ({ prisma: runtime, pool: runtimePool } = createClient(
      runtimeDatabaseUrl(adminUrl, runtimePassword),
    ));
    await runtime.$connect();
  });

  afterAll(async () => {
    await runtime?.$disconnect();
    await admin?.$disconnect();
    await runtimePool?.end();
    await adminPool?.end();
  });

  beforeEach(async () => {
    await wipeBoostTables(admin);
  });

  it('allows a second non-selected Meta ad account for the same user', async () => {
    const seed = await seedBase(runtime);
    const second: MetaAdAccount = await runtime.metaAdAccount.create({
      data: {
        id: randomUUID(),
        userId: seed.userId,
        metaAdAccountId: 'act_other',
        currency: 'USD',
        isSelected: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    expect(second.isSelected).toBe(false);
  });

  it('rejects a second selected Meta ad account for the same user', async () => {
    const seed = await seedBase(runtime);
    await expectConstraintReject(
      () =>
        runtime.metaAdAccount.create({
          data: {
            id: randomUUID(),
            userId: seed.userId,
            metaAdAccountId: 'act_other',
            currency: 'USD',
            isSelected: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        }),
      {
        sqlState: '23505',
        constraint: 'meta_ad_accounts_one_selected_per_user',
      },
    );
  });

  it('allows occupying boosts on different posts', async () => {
    const seed = await seedBase(runtime);
    await runtime.postBoost.create({ data: boostDefaults(seed) });
    const otherPost: Post = await runtime.post.create({
      data: {
        id: randomUUID(),
        content: 'other',
        status: 'PUBLISHED',
        userId: seed.userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    const second = await runtime.postBoost.create({
      data: boostDefaults(seed, { postId: otherPost.id }),
    });
    expect(second.occupiesSlot).toBe(true);
  });

  it('rejects a second occupying boost for the same post', async () => {
    const seed = await seedBase(runtime);
    await runtime.postBoost.create({ data: boostDefaults(seed) });
    await expectConstraintReject(() => runtime.postBoost.create({ data: boostDefaults(seed) }), {
      sqlState: '23505',
      constraint: 'post_boosts_one_occupying_slot_per_post',
    });
  });

  it('rejects FAILED with occupies_slot=true', async () => {
    const seed = await seedBase(runtime);
    await expectConstraintReject(
      () =>
        runtime.postBoost.create({
          data: boostDefaults(seed, {
            provisioningStatus: 'FAILED',
            occupiesSlot: true,
          }),
        }),
      {
        sqlState: '23514',
        constraint: 'post_boosts_failed_never_occupies',
      },
    );
  });

  it('rejects FAILED with any Meta object id set', async () => {
    const seed = await seedBase(runtime);
    await expectConstraintReject(
      () =>
        runtime.postBoost.create({
          data: boostDefaults(seed, {
            provisioningStatus: 'FAILED',
            occupiesSlot: false,
            metaCampaignId: 'camp_1',
          }),
        }),
      {
        sqlState: '23514',
        constraint: 'post_boosts_failed_implies_null_meta_ids',
      },
    );
  });

  it('rejects PENDING with occupies_slot=false', async () => {
    const seed = await seedBase(runtime);
    await expectConstraintReject(
      () =>
        runtime.postBoost.create({
          data: boostDefaults(seed, {
            provisioningStatus: 'PENDING',
            occupiesSlot: false,
          }),
        }),
      {
        sqlState: '23514',
        // Both CHECKs reject this row; Postgres reports one.
        constraint: ['post_boosts_inflight_always_occupies', 'post_boosts_free_requires_proof'],
      },
    );
  });

  it('rejects free without proof (SUCCEEDED, occupies false, no audit)', async () => {
    const seed = await seedBase(runtime);
    await expectConstraintReject(
      () =>
        runtime.postBoost.create({
          data: boostDefaults(seed, {
            provisioningStatus: 'SUCCEEDED',
            occupiesSlot: false,
            freedByAuditId: null,
          }),
        }),
      {
        sqlState: '23514',
        constraint: 'post_boosts_free_requires_proof',
      },
    );
  });

  it('allows zero-ID FAILED free without audit', async () => {
    const seed = await seedBase(runtime);
    const row = await runtime.postBoost.create({
      data: boostDefaults(seed, {
        provisioningStatus: 'FAILED',
        occupiesSlot: false,
        metaCampaignId: null,
        metaAdSetId: null,
        metaAdCreativeId: null,
        metaAdId: null,
      }),
    });
    expect(row.occupiesSlot).toBe(false);
    expect(row.freedByAuditId).toBeNull();
  });

  it('rejects lifetime ≠ daily × days and non-3-char currency', async () => {
    const seed = await seedBase(runtime);
    await expectConstraintReject(
      () =>
        runtime.postBoost.create({
          data: boostDefaults(seed, {
            dailySpendTargetMinor: 1000n,
            durationDays: 3,
            lifetimeBudgetMinor: 999n,
          }),
        }),
      {
        sqlState: '23514',
        constraint: 'post_boosts_lifetime_equals_daily_times_days',
      },
    );
    await expectConstraintReject(
      () =>
        runtime.postBoost.create({
          data: boostDefaults(seed, {
            accountCurrencyAtCreate: 'US',
          }),
        }),
      {
        sqlState: '23514',
        constraint: 'post_boosts_currency_length_3',
      },
    );
  });

  it('rejects free using another boost’s audit id (composite FK)', async () => {
    const seed = await seedBase(runtime);
    const boostA = await runtime.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    const otherPost = await runtime.post.create({
      data: {
        id: randomUUID(),
        content: 'other',
        status: 'PUBLISHED',
        userId: seed.userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    const boostB = await runtime.postBoost.create({
      data: boostDefaults(seed, {
        postId: otherPost.id,
        provisioningStatus: 'SUCCEEDED',
      }),
    });
    const auditA = await runtime.postBoostResolutionAudit.create({
      data: {
        id: randomUUID(),
        postBoostId: boostA.id,
        resolvedBy: 'system_reconcile',
        resolutionEvidenceRef: 'evidence:a',
      },
    });

    await expectConstraintReject(
      () =>
        runtime.postBoost.update({
          where: { id: boostB.id },
          data: {
            occupiesSlot: false,
            freedByAuditId: auditA.id,
          },
        }),
      {
        sqlState: '23503',
        constraint: 'post_boosts_freed_by_audit_ownership_fkey',
      },
    );
  });

  it('rejects occupies_slot false → true (no re-occupy)', async () => {
    const seed = await seedBase(runtime);
    const boost = await runtime.postBoost.create({
      data: boostDefaults(seed, {
        provisioningStatus: 'FAILED',
        occupiesSlot: false,
      }),
    });
    await expectConstraintReject(
      () =>
        runtime.postBoost.update({
          where: { id: boost.id },
          data: {
            provisioningStatus: 'PENDING',
            occupiesSlot: true,
          },
        }),
      {
        sqlState: '23514',
        messageIncludes: 'P-REOCCUPY',
      },
    );
  });

  it('rejects audit UPDATE/DELETE as sps_runtime (GRANT + trigger)', async () => {
    const seed = await seedBase(runtime);
    const boost = await runtime.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    const audit = await runtime.postBoostResolutionAudit.create({
      data: {
        id: randomUUID(),
        postBoostId: boost.id,
        resolvedBy: 'system_reconcile',
        resolutionEvidenceRef: 'evidence:append',
      },
    });

    await expectConstraintReject(
      () =>
        runtime.postBoostResolutionAudit.update({
          where: { id: audit.id },
          data: { resolutionEvidenceRef: 'tampered' },
        }),
      { messageIncludes: 'permission denied' },
    );
    await expectConstraintReject(
      () => runtime.postBoostResolutionAudit.delete({ where: { id: audit.id } }),
      { messageIncludes: 'permission denied' },
    );
  });

  it('rejects audit UPDATE/DELETE as admin (trigger, not GRANT)', async () => {
    const seed = await seedBase(admin);
    const boost = await admin.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    const audit: PostBoostResolutionAudit = await admin.postBoostResolutionAudit.create({
      data: {
        id: randomUUID(),
        postBoostId: boost.id,
        resolvedBy: 'system_reconcile',
        resolutionEvidenceRef: 'evidence:admin-trigger',
      },
    });

    await expectConstraintReject(
      () =>
        admin.postBoostResolutionAudit.update({
          where: { id: audit.id },
          data: { resolutionEvidenceRef: 'tampered' },
        }),
      { messageIncludes: 'append-only' },
    );
    await expectConstraintReject(
      () => admin.postBoostResolutionAudit.delete({ where: { id: audit.id } }),
      { messageIncludes: 'append-only' },
    );
  });

  it('rejects empty audit evidence', async () => {
    const seed = await seedBase(runtime);
    const boost = await runtime.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    await expectConstraintReject(
      () =>
        runtime.postBoostResolutionAudit.create({
          data: {
            id: randomUUID(),
            postBoostId: boost.id,
            resolvedBy: 'system_reconcile',
            resolutionEvidenceRef: '   ',
          },
        }),
      {
        sqlState: '23514',
        constraint: 'post_boost_resolution_audits_evidence_nonempty',
      },
    );
  });

  it('refuses hard-delete of Post with boost history (Restrict)', async () => {
    const seed = await seedBase(runtime);
    await runtime.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    await expectConstraintReject(() => runtime.post.delete({ where: { id: seed.postId } }), {
      sqlState: '23503',
    });
  });

  it('refuses hard-delete of User with boost history (Restrict)', async () => {
    const seed = await seedBase(runtime);
    await runtime.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    await expectConstraintReject(() => runtime.user.delete({ where: { id: seed.userId } }), {
      sqlState: '23503',
    });
  });

  it('frees ENDED delivery only with system_reconcile audit + freedByAuditId', async () => {
    const seed = await seedBase(runtime);
    const boost: PostBoost = await runtime.postBoost.create({
      data: boostDefaults(seed, {
        provisioningStatus: 'SUCCEEDED',
        deliveryStatus: 'ACTIVE',
        occupiesSlot: true,
      }),
    });

    await expectConstraintReject(
      () =>
        runtime.postBoost.update({
          where: { id: boost.id },
          data: {
            deliveryStatus: 'ENDED',
            occupiesSlot: false,
          },
        }),
      {
        sqlState: '23514',
        constraint: 'post_boosts_free_requires_proof',
      },
    );

    const auditId = randomUUID();
    await runtime.$transaction(async (tx) => {
      await tx.postBoostResolutionAudit.create({
        data: {
          id: auditId,
          postBoostId: boost.id,
          resolvedBy: 'system_reconcile',
          resolutionEvidenceRef: 'evidence:ended-terminal',
        },
      });
      await tx.postBoost.update({
        where: { id: boost.id },
        data: {
          deliveryStatus: 'ENDED',
          occupiesSlot: false,
          freedByAuditId: auditId,
        },
      });
    });

    const freed = await runtime.postBoost.findUniqueOrThrow({
      where: { id: boost.id },
    });
    expect(freed.occupiesSlot).toBe(false);
    expect(freed.freedByAuditId).toBe(auditId);
    expect(freed.deliveryStatus).toBe('ENDED');
  });

  it('requires audit insert before boost free update (composite FK order)', async () => {
    const seed = await seedBase(runtime);
    const boost = await runtime.postBoost.create({
      data: boostDefaults(seed, { provisioningStatus: 'SUCCEEDED' }),
    });
    const auditId = randomUUID();

    await expectConstraintReject(
      () =>
        runtime.postBoost.update({
          where: { id: boost.id },
          data: {
            occupiesSlot: false,
            freedByAuditId: auditId,
          },
        }),
      {
        sqlState: '23503',
        constraint: 'post_boosts_freed_by_audit_ownership_fkey',
      },
    );

    await runtime.$transaction(async (tx) => {
      await tx.postBoostResolutionAudit.create({
        data: {
          id: auditId,
          postBoostId: boost.id,
          resolvedBy: 'system_reconcile',
          resolutionEvidenceRef: 'evidence:order',
        },
      });
      await tx.postBoost.update({
        where: { id: boost.id },
        data: {
          occupiesSlot: false,
          freedByAuditId: auditId,
        },
      });
    });
  });
});
