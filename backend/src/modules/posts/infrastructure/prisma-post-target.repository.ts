import { Injectable } from '@nestjs/common';
import {
  PostTarget as PrismaPostTarget,
  PostTargetStatus as PrismaPostTargetStatus,
} from '@prisma/client';
import { PrismaService } from 'database/prisma.service';
import { PostTarget, PostTargetStatus } from '../domain/entities/post-target.entity';
import { PostTargetRepository } from '../domain/repositories/post-target.repository';

@Injectable()
export class PrismaPostTargetRepository implements PostTargetRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(target: PostTarget): Promise<void> {
    await this.prisma.postTarget.upsert({
      where: { id: target.id },
      create: {
        id: target.id,
        postId: target.postId,
        platform: target.platform,
        status: target.status.toUpperCase() as PrismaPostTargetStatus,
        pageId: target.pageId,
        platformPostId: target.platformPostId,
        errorMessage: target.errorMessage,
      },
      update: {
        status: target.status.toUpperCase() as PrismaPostTargetStatus,
        pageId: target.pageId,
        platformPostId: target.platformPostId,
        errorMessage: target.errorMessage,
      },
    });
  }

  async findById(id: string): Promise<PostTarget | null> {
    const record = await this.prisma.postTarget.findUnique({ where: { id } });
    if (!record) return null;
    return this.toEntity(record);
  }

  async findByPostId(postId: string): Promise<PostTarget[]> {
    const records = await this.prisma.postTarget.findMany({ where: { postId } });
    return records.map((record) => this.toEntity(record));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.postTarget.delete({ where: { id } });
  }

  private toEntity(record: PrismaPostTarget): PostTarget {
    return new PostTarget(
      record.id,
      record.postId,
      record.platform,
      record.status.toLowerCase() as PostTargetStatus,
      record.pageId,
      record.platformPostId,
      record.errorMessage,
    );
  }
}
