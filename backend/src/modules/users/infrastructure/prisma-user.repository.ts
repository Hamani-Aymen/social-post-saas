import { Injectable } from '@nestjs/common';
import { PrismaService } from 'database/prisma.service';
import { User } from '../domain/entities/user.entity';
import { UserRepository } from '../domain/repositories/user.repository';

/**
 * PrismaUserRepository – the Prisma (PostgreSQL) implementation of UserRepository.
 *
 * WHY is this in `infrastructure/` and not in `domain/`?
 * - The domain defines WHAT we want (find user by email).
 * - The infrastructure defines HOW (Prisma SQL query).
 * - This separation lets you swap Prisma for anything else without
 *   touching your use-cases or domain entities.
 *
 * Notice the mapping: we convert a Prisma record (plain object)
 * into a User domain entity. This prevents Prisma from leaking
 * into the application or domain layers.
 */
@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    if (!record) return null;
    return new User(record.id, record.email, record.passwordHash, record.createdAt);
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { email } });
    if (!record) return null;
    return new User(record.id, record.email, record.passwordHash, record.createdAt);
  }

  async save(user: User): Promise<void> {
    await this.prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        createdAt: user.createdAt,
      },
      update: {
        email: user.email,
        passwordHash: user.passwordHash,
      },
    });
  }
}
