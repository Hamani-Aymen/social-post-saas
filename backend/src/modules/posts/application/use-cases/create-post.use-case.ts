import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { Post, PostStatus } from '../../domain/entities/post.entity';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';

export interface CreatePostInput {
  userId: string;
  content: string;
  scheduledFor?: Date;
}

export interface CreatePostOutput {
  id: string;
  status: PostStatus;
  scheduledFor: Date | null;
}

@Injectable()
export class CreatePostUseCase implements UseCase<CreatePostInput, Result<CreatePostOutput>> {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
  ) {}

  async execute(input: CreatePostInput): Promise<Result<CreatePostOutput>> {
    if (!input.content?.trim()) {
      return err(new Error('Content is required'));
    }

    const status: PostStatus = input.scheduledFor ? 'SCHEDULED' : 'DRAFT';
    const now = new Date();

    const post = new Post(
      randomUUID(),
      input.content.trim(),
      status,
      input.scheduledFor ?? null,
      input.userId,
      now,
      now,
    );

    await this.postRepository.save(post);

    return ok({
      id: post.id,
      status: post.status,
      scheduledFor: post.scheduledFor,
    });
  }
}
