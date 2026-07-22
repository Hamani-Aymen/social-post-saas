import { Injectable } from '@nestjs/common';
import { Post } from '../domain/entities/post.entity';
import { PostMedia } from '../domain/entities/post-media.entity';
import { PostRepository } from '../domain/repositories/post.repository';

/**
 * In-memory implementation of PostRepository used exclusively in unit tests.
 *
 * This fake keeps the storage logic simple so tests stay fast and focused on
 * application behaviour, not on Prisma internals. It mirrors the pagination
 * contract of PrismaPostRepository:
 *   - Sort by createdAt DESC (newest first).
 *   - Apply the same explicit skip / take formula.
 *   - Return the full count of all matching records (not just the page size).
 *
 * IMPORTANT: this class must stay in sync with the PostRepository interface.
 * If you add a method to the interface you must implement it here too, otherwise
 * the TypeScript compiler will tell you.
 */
@Injectable()
export class InMemoryPostRepository implements PostRepository {
  private readonly items = new Map<string, Post>();
  private readonly mediaByPost = new Map<string, PostMedia[]>();

  async save(post: Post): Promise<void> {
    this.items.set(post.id, post);
  }

  async saveWithMedia(post: Post, media: PostMedia[]): Promise<void> {
    this.items.set(post.id, post);
    this.mediaByPost.set(post.id, media);
  }

  async findById(id: string): Promise<Post | null> {
    return this.items.get(id) ?? null;
  }

  async findByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<{ posts: Post[]; total: number }> {
    // Gather all posts for this user, sorted by createdAt DESC (newest first).
    const all = Array.from(this.items.values())
      .filter((post) => post.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const total = all.length;

    // Same skip / take formula as PrismaPostRepository — single source of truth
    // for the pagination math lives in the use case (PaginationMeta) but the
    // slice must be consistent between implementations.
    const skip = (page - 1) * limit;
    const take = limit;

    return {
      posts: all.slice(skip, skip + take),
      total,
    };
  }

  async update(post: Post): Promise<void> {
    this.items.set(post.id, post);
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  /** Test helper — resets state between tests. */
  clear(): void {
    this.items.clear();
  }
}
