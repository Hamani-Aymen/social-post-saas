import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

/**
 * PrismaService wraps PrismaClient and integrates with NestJS lifecycle.
 *
 * WHY extend PrismaClient instead of injecting it directly?
 * - We get full type inference from the generated client.
 * - We can hook into NestJS module lifecycle (onModuleInit) to open the
 *   connection cleanly rather than relying on lazy auto-connect.
 * - Explicitly injecting ConfigService allows us to dynamically pass the
 *   database URL to the generated client.
 *
 * NOTE on Prisma 7:
 * - Prisma 7 requires driver adapters (e.g., @prisma/adapter-pg) instead of the old `datasources.db.url` option.
 * - If you see type errors like `Subset<PrismaClientOptions, ...>`, it usually means the client hasn't been
 *   generated yet. Run `npx prisma generate` to fix it.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor(@Inject(ConfigService) config: ConfigService) {
    const connectionString = config.getOrThrow<string>('DATABASE_URL');
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }
}
