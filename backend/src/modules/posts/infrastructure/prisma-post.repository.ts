import { Injectable } from '@nestjs/common';
import { PostMediaType as PrismaPostMediaType } from '@prisma/client';
import { PrismaService } from 'database/prisma.service';
import { Post, PostStatus } from '../domain/entities/post.entity';
import { PostMedia } from '../domain/entities/post-media.entity';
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

  async saveWithMedia(post: Post, media: PostMedia[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.post.upsert({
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
      if (media.length > 0) {
        await tx.postMedia.createMany({
          data: media.map((m) => ({
            id: m.id,
            postId: m.postId,
            type: m.type as PrismaPostMediaType,
            path: m.path,
            sortOrder: m.sortOrder,
            createdAt: m.createdAt,
          })),
        });
      }
    });
  }

  async findById(id: string): Promise<Post | null> {
    const record = await this.prisma.post.findUnique({ where: { id } });
    if (!record) return null;
    return this.toEntity(record);
  }

  /**
   * Returns a paginated slice of posts for a user, ordered newest-first.
   *
   * We use Promise.all to run the `findMany` and `count` queries concurrently —
   * both read from the same DB state within the same request so isolation is
   * not a concern at this phase.
   *
   * SKIP / TAKE calculation (explicit for clarity):
   *   skip = (page - 1) * limit   → number of records to skip before the window
   *   take = limit                 → size of the window
   *
   *   Example: page=2, limit=20  →  skip=20, take=20  →  records 21–40
   *
   * The composite index `@@index([userId, createdAt(sort: Desc)])` in schema.prisma
   * allows Postgres to satisfy both the WHERE filter and the ORDER BY in a single
   * B-tree index scan instead of a full table scan + sort.
   *
   * SOURCES:
   *   - Prisma findMany / pagination: https://www.prisma.io/docs/orm/prisma-client/queries/pagination
   *   - Prisma count:                 https://www.prisma.io/docs/orm/reference/prisma-client-reference#count
   *   - Postgres index strategies:    https://www.postgresql.org/docs/current/indexes-multicolumn.html
   */
  async findByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<{ posts: Post[]; total: number }> {
    // Named variables make the intent unambiguous and mirror Prisma's own argument names.
    const skip = (page - 1) * limit;
    const take = limit;

    const [records, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.post.count({ where: { userId } }),
    ]);

    return {
      posts: records.map((r) => this.toEntity(r)),
      total,
    };
  }

  /**
   * Updates the mutable fields of an existing post.
   *
   * Uses Prisma `update` (not `upsert`) intentionally — if the post does not
   * exist, Prisma will throw a P2025 error. The caller (use case layer) is
   * responsible for verifying existence before calling this method, so a missing
   * record here indicates a programming error, not a user error.
   */
  async update(post: Post): Promise<void> {
    await this.prisma.post.update({
      where: { id: post.id },
      data: {
        content: post.content,
        status: post.status,
        scheduledFor: post.scheduledFor,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.post.delete({ where: { id } });
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /** Maps a raw Prisma record to the domain Post entity. */
  private toEntity(record: {
    id: string;
    content: string;
    status: string;
    scheduledFor: Date | null;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Post {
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
}
