import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { Post, PostStatus } from '../../domain/entities/post.entity';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';

export interface UpdatePostInput {
  postId: string;
  userId: string;
  content?: string;
  scheduledFor?: Date | null;
}

export interface UpdatePostOutput {
  id: string;
  content: string;
  status: PostStatus;
  scheduledFor: Date | null;
  updatedAt: Date;
}

/**
 * UpdatePostUseCase — application-layer orchestration for updating a post.
 *
 * Business rules enforced here:
 *   1. The post must exist.
 *   2. Only the owner can update their post.
 *   3. At least one field must be provided (no-op updates are rejected).
 *   4. Content, if provided, must not be empty after trimming.
 *   5. Status is recalculated: if scheduledFor becomes set → SCHEDULED,
 *      if it is explicitly removed → DRAFT.
 *
 * SOURCES:
 *   - Clean Architecture, Chapter 22 — Use Cases (Robert C. Martin)
 *   - NestJS Custom Providers: https://docs.nestjs.com/fundamentals/custom-providers
 */
@Injectable()
export class UpdatePostUseCase implements UseCase<UpdatePostInput, Result<UpdatePostOutput>> {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
  ) {}

  async execute(input: UpdatePostInput): Promise<Result<UpdatePostOutput>> {
    // 1. Find the existing post
    const existing = await this.postRepository.findById(input.postId);
    if (!existing) {
      return err(new Error('Post not found'));
    }

    // 2. Ownership check
    if (existing.userId !== input.userId) {
      return err(new Error('Unauthorized to update this post'));
    }

    // 3. At least one field must be provided
    const hasContentUpdate = input.content !== undefined;
    const hasScheduleUpdate = input.scheduledFor !== undefined;

    if (!hasContentUpdate && !hasScheduleUpdate) {
      return err(new Error('No fields to update'));
    }

    // 4. Validate content if provided
    const newContent = hasContentUpdate ? input.content!.trim() : existing.content;
    if (!newContent) {
      return err(new Error('Content cannot be empty'));
    }

    // 5. Determine new scheduledFor and recalculate status
    const newScheduledFor = hasScheduleUpdate
      ? (input.scheduledFor ?? null)
      : existing.scheduledFor;

    const newStatus: PostStatus = newScheduledFor ? 'SCHEDULED' : 'DRAFT';

    // Build the updated entity
    const now = new Date();
    const updatedPost = new Post(
      existing.id,
      newContent,
      newStatus,
      newScheduledFor,
      existing.userId,
      existing.createdAt,
      now,
    );

    await this.postRepository.update(updatedPost);

    return ok({
      id: updatedPost.id,
      content: updatedPost.content,
      status: updatedPost.status,
      scheduledFor: updatedPost.scheduledFor,
      updatedAt: updatedPost.updatedAt,
    });
  }
}
