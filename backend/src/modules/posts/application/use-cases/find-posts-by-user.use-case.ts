import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, ok } from 'common/types/result';
import { PostStatus } from '../../domain/entities/post.entity';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';

export interface FindPostsByUserInput {
  userId: string;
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
}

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
    const posts = await this.postRepository.findByUserId(input.userId);

    return ok({
      posts: posts.map((p) => ({
        id: p.id,
        content: p.content,
        status: p.status,
        scheduledFor: p.scheduledFor,
        createdAt: p.createdAt,
      })),
    });
  }
}
