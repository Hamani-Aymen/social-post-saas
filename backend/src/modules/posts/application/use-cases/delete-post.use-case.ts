import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';

export interface DeletePostInput {
  postId: string;
  userId: string; // To ensure we only delete OUR posts
}

export type DeletePostOutput = void;

@Injectable()
export class DeletePostUseCase implements UseCase<DeletePostInput, Result<DeletePostOutput>> {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
  ) {}

  async execute(input: DeletePostInput): Promise<Result<DeletePostOutput>> {
    const post = await this.postRepository.findById(input.postId);

    if (!post) {
      return err(new Error('Post not found'));
    }

    if (post.userId !== input.userId) {
      return err(new Error('Unauthorized to delete this post'));
    }

    await this.postRepository.delete(input.postId);
    return ok(undefined);
  }
}
