import { Injectable } from '@nestjs/common';
import { PrismaService } from 'database/prisma.service';
import { Post, PostStatus } from '../domain/entities/post.entity';
import { PostRepository } from '../domain/repositories/post.repository';

@Injectable()
export class PrismaPostRepository implements PostRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(post: Post): Promise<void> {
    await this.prisma.post.upsert({
      where: { id: post.id },
      create: {
        id: post.id,
        content: post.content,
        status: post.status,
        scheduledFor: post.scheduledFor,
        userId: post.userId,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      },
      update: {
        content: post.content,
        status: post.status,
        scheduledFor: post.scheduledFor,
      },
    });
  }

  async findById(id: string): Promise<Post | null> {
    const record = await this.prisma.post.findUnique({ where: { id } });
    if (!record) return null;
    return new Post(
      record.id,
      record.content,
      record.status as PostStatus,
      record.scheduledFor,
      record.userId,
      record.createdAt,
      record.updatedAt,
    );
  }

  async findByUserId(userId: string): Promise<Post[]> {
    const records = await this.prisma.post.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return records.map(
      (record) =>
        new Post(
          record.id,
          record.content,
          record.status as PostStatus,
          record.scheduledFor,
          record.userId,
          record.createdAt,
          record.updatedAt,
        ),
    );
  }

  async delete(id: string): Promise<void> {
    await this.prisma.post.delete({ where: { id } });
  }
}
