import { Injectable } from '@nestjs/common';
import { PageStatus as PrismaPageStatus } from '@prisma/client';
import { PrismaService } from 'database/prisma.service';
import { Page, PageStatus } from '../domain/entities/page.entity';
import { PageRepository } from '../domain/repositories/page.repository';

@Injectable()
export class PrismaPageRepository implements PageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(page: Page): Promise<void> {
    await this.prisma.page.upsert({
      where: { id: page.id },
      create: {
        id: page.id,
        userId: page.userId,
        platformPageId: page.platformPageId,
        name: page.name,
        accessToken: page.accessToken,
        status: page.status as PrismaPageStatus,
        connectedAt: page.connectedAt,
        createdAt: page.createdAt,
        updatedAt: page.updatedAt,
      },
      update: {
        name: page.name,
        accessToken: page.accessToken,
        status: page.status as PrismaPageStatus,
        updatedAt: new Date(),
      },
    });
  }

  async findById(id: string): Promise<Page | null> {
    const record = await this.prisma.page.findUnique({ where: { id } });
    if (!record) return null;
    return this.toEntity(record);
  }

  async findByPlatformPageId(platformPageId: string): Promise<Page | null> {
    const record = await this.prisma.page.findFirst({
      where: { platformPageId, status: 'CONNECTED' },
    });
    if (!record) return null;
    return this.toEntity(record);
  }

  async findByUserId(userId: string): Promise<Page[]> {
    const records = await this.prisma.page.findMany({ where: { userId } });
    return records.map((r) => this.toEntity(r));
  }

  async findConnectedByUserId(userId: string): Promise<Page[]> {
    const records = await this.prisma.page.findMany({
      where: { userId, status: 'CONNECTED' },
      orderBy: { connectedAt: 'desc' },
    });
    return records.map((r) => this.toEntity(r));
  }

  async countConnectedByUserId(userId: string): Promise<number> {
    return this.prisma.page.count({ where: { userId, status: 'CONNECTED' } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.page.delete({ where: { id } });
  }

  private toEntity(record: {
    id: string;
    userId: string;
    platformPageId: string;
    name: string;
    accessToken: string;
    status: string;
    connectedAt: Date;
    createdAt: Date;
    updatedAt: Date;
  }): Page {
    return new Page(
      record.id,
      record.userId,
      record.platformPageId,
      record.name,
      record.accessToken,
      record.status as PageStatus,
      record.connectedAt,
      record.createdAt,
      record.updatedAt,
    );
  }
}
