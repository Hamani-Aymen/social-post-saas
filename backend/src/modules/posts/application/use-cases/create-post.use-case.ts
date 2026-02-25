import { randomUUID } from 'crypto';
import { UseCase } from 'core/application/use-case.interface';
import { Result, err, ok } from 'core/domain/result';
import { Post, PostStatus } from '../../domain/entities/post.entity';
import { PostRepository } from '../../domain/repositories/post.repository';

export interface CreatePostInput {
  content: string;
  scheduledFor?: Date;
}

export interface CreatePostOutput {
  id: string;
  status: PostStatus;
  scheduledFor: Date | null;
}

export class CreatePostUseCase
  implements UseCase<CreatePostInput, Result<CreatePostOutput>>
{
  constructor(private readonly postRepository: PostRepository) {}

  async execute(input: CreatePostInput): Promise<Result<CreatePostOutput>> {
    if (!input.content?.trim()) {
      return err(new Error('Content is required'));
    }

    const status: PostStatus = input.scheduledFor ? 'scheduled' : 'draft';

    const post = new Post(
      randomUUID(),
      input.content.trim(),
      status,
      input.scheduledFor ?? null
    );

    await this.postRepository.save(post);

    return ok({
      id: post.id,
      status: post.status,
      scheduledFor: post.scheduledFor
    });
  }
}

