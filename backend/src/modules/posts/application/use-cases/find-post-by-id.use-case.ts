import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';
import { PostResponse } from './find-posts-by-user.use-case';

export interface FindPostByIdInput {
  postId: string;
  userId: string; // For authorization
}

export type FindPostByIdOutput = PostResponse;

@Injectable()
export class FindPostByIdUseCase implements UseCase<FindPostByIdInput, Result<FindPostByIdOutput>> {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
  ) {}

  async execute(input: FindPostByIdInput): Promise<Result<FindPostByIdOutput>> {
    const post = await this.postRepository.findById(input.postId);

    if (!post) {
      return err(new Error('Post not found'));
    }

    // Authorization check
    if (post.userId !== input.userId) {
      return err(new Error('Unauthorized to view this post'));
    }

    return ok({
      id: post.id,
      content: post.content,
      status: post.status,
      scheduledFor: post.scheduledFor,
      createdAt: post.createdAt,
    });
  }
}
