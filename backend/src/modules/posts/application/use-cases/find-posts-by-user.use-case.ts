import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, ok } from 'common/types/result';
import { PaginationMeta, PaginationParams } from 'common/types/pagination.types';
import { PostStatus } from '../../domain/entities/post.entity';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';

// ---------------------------------------------------------------------------
// Input / Output contracts
// The use case owns these types — they are the application layer's public API.
// PaginationMeta is brought in from common/ because it is a shared-kernel type
// with no domain semantics (see common/types/pagination.types.ts for the full
// architectural rationale).
// ---------------------------------------------------------------------------

export interface FindPostsByUserInput {
  userId: string;
  /** 1-indexed page number. Default: 1 (applied at DTO layer before reaching here). */
  page: number;
  /** Items per page, max 100 (enforced at DTO layer). Default: 20. */
  limit: number;
}

export interface PostResponse {
  id: string;
  content: string;
  status: PostStatus;
  scheduledFor: Date | null;
  createdAt: Date;
}

export interface FindPostsByUserOutput {
  posts: PostResponse[];
  /** Pagination metadata for the client to render page controls. */
  meta: PaginationMeta;
}

// ---------------------------------------------------------------------------
// Use Case
// ---------------------------------------------------------------------------

/**
 * Retrieves a paginated list of posts belonging to the requesting user.
 *
 * RESPONSIBILITIES:
 *   - Translate the application input into a repository query.
 *   - Compute `PaginationMeta` (including totalPages) from the raw count.
 *   - Map Prisma-agnostic domain entities into presentation-safe response objects.
 *
 * PAGINATION FORMULA:
 *   totalPages = Math.ceil(total / limit)
 *   Edge cases:
 *     total = 0  →  totalPages = 0   (no pages of content)
 *     page > totalPages  →  posts = []  but still HTTP 200 (not an error;
 *       the page simply falls beyond available data)
 *
 * SOURCES:
 *   - NestJS Use Cases pattern: https://docs.nestjs.com/providers
 *   - NestJS Testing: https://docs.nestjs.com/fundamentals/testing
 */
@Injectable()
export class FindPostsByUserUseCase implements UseCase<
  FindPostsByUserInput,
  Result<FindPostsByUserOutput>
> {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
  ) {}

  async execute(input: FindPostsByUserInput): Promise<Result<FindPostsByUserOutput>> {
    const pagination: PaginationParams = { page: input.page, limit: input.limit };

    const { posts, total } = await this.postRepository.findByUserId(input.userId, pagination);

    const meta: PaginationMeta = {
      total,
      page: input.page,
      limit: input.limit,
      // Math.ceil handles total=0 correctly: Math.ceil(0 / n) = 0
      totalPages: Math.ceil(total / input.limit),
    };

    return ok({
      posts: posts.map((p) => ({
        id: p.id,
        content: p.content,
        status: p.status,
        scheduledFor: p.scheduledFor,
        createdAt: p.createdAt,
      })),
      meta,
    });
  }
}
