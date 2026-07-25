import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from 'database/prisma.service';
import {
  FacebookAuthRecord,
  FacebookAuthRepository,
} from '../domain/repositories/facebook-auth.repository';

@Injectable()
export class PrismaFacebookAuthRepository implements FacebookAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(userId: string, longLivedUserToken: string, expiresAt: Date | null): Promise<void> {
    await this.prisma.facebookAuth.upsert({
      where: { userId },
      create: {
        id: randomUUID(),
        userId,
        longLivedUserToken,
        expiresAt,
      },
      update: {
        longLivedUserToken,
        expiresAt,
        updatedAt: new Date(),
      },
    });
  }

  async findByUserId(userId: string): Promise<FacebookAuthRecord | null> {
    const record = await this.prisma.facebookAuth.findUnique({ where: { userId } });
    if (!record) return null;
    return {
      userId: record.userId,
      longLivedUserToken: record.longLivedUserToken,
      expiresAt: record.expiresAt,
    };
  }
}
