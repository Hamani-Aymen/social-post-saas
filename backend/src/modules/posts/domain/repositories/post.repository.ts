import { Post } from '../entities/post.entity';
import { PostMedia } from '../entities/post-media.entity';

/**
 * Domain repository interface for Post persistence.
 *
 * This interface lives in the *domain* layer — it describes WHAT data operations
 * are needed without prescribing HOW they are implemented (Prisma, in-memory, etc.).
 * The concrete implementations (PrismaPostRepository, InMemoryPostRepository) live
 * in the *infrastructure* layer and depend on this interface, not the other way around.
 * This is the Dependency Inversion Principle (DIP) from Clean Architecture in practice.
 *
 * SOURCES:
 *   - Martin, R. C. (2017). Clean Architecture. Chapter 11 — The Dependency Inversion Principle.
 *   - NestJS Custom Providers (injection tokens): https://docs.nestjs.com/fundamentals/custom-providers
 */
export interface PostRepository {
  save(post: Post): Promise<void>;

  /** Persist post and media in one atomic unit (or fail entirely). */
  saveWithMedia(post: Post, media: PostMedia[]): Promise<void>;

  findById(id: string): Promise<Post | null>;

  /**
   * Returns a page of posts for a given user plus the total record count.
   *
   * Returning `{ posts, total }` (instead of just the array) keeps the repository
   * interface minimal — the caller decides whether to compute `totalPages` etc.
   * Pagination metadata construction belongs to the application layer (use case),
   * not here. That way this interface stays stable even if the meta shape evolves.
   *
   * @param userId  - Owner of the posts.
   * @param page    - 1-indexed page number.
   * @param limit   - Items per page.
   */
  findByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<{ posts: Post[]; total: number }>;

  /**
   * Updates an existing post's mutable fields.
   *
   * The caller is responsible for verifying ownership before calling this method.
   * Only `content`, `status`, and `scheduledFor` are mutable — the repository
   * implementation should update these fields and refresh `updatedAt`.
   *
   * @param post - The full Post entity with updated field values.
   */
  update(post: Post): Promise<void>;

  delete(id: string): Promise<void>;
}

/** Injection token used with NestJS DI. Avoids string-literal magic. */
export const POST_REPOSITORY = Symbol('PostRepository');
