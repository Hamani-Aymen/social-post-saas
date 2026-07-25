import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { PostStatus } from '../../domain/entities/post.entity';
import { POST_REPOSITORY, PostRepository } from '../../domain/repositories/post.repository';
import {
  POST_MEDIA_REPOSITORY,
  PostMediaRepository,
} from '../../domain/repositories/post-media.repository';
import {
  POST_TARGET_REPOSITORY,
  PostTargetRepository,
} from '../../domain/repositories/post-target.repository';

export interface FindPostByIdInput {
  postId: string;
  userId: string;
}

export interface FindPostByIdOutput {
  id: string;
  content: string;
  status: PostStatus;
  scheduledFor: Date | null;
  createdAt: Date;
  media: Array<{
    id: string;
    type: string;
    path: string;
    url: string;
    sortOrder: number;
  }>;
  targets: Array<{
    id: string;
    platform: string;
    status: string;
    pageId: string | null;
    platformPostId: string | null;
    errorMessage: string | null;
  }>;
}

@Injectable()
export class FindPostByIdUseCase implements UseCase<FindPostByIdInput, Result<FindPostByIdOutput>> {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
    @Inject(POST_MEDIA_REPOSITORY)
    private readonly postMediaRepository: PostMediaRepository,
    @Inject(POST_TARGET_REPOSITORY)
    private readonly postTargetRepository: PostTargetRepository,
  ) {}

  async execute(input: FindPostByIdInput): Promise<Result<FindPostByIdOutput>> {
    const post = await this.postRepository.findById(input.postId);

    if (!post) {
      return err(new Error('Post not found'));
    }

    if (post.userId !== input.userId) {
      return err(new Error('Unauthorized to view this post'));
    }

    const [media, targets] = await Promise.all([
      this.postMediaRepository.findByPostId(post.id),
      this.postTargetRepository.findByPostId(post.id),
    ]);

    return ok({
      id: post.id,
      content: post.content,
      status: post.status,
      scheduledFor: post.scheduledFor,
      createdAt: post.createdAt,
      media: media.map((m) => ({
        id: m.id,
        type: m.type,
        path: m.path,
        url: `/${m.path.replace(/^\/+/, '')}`,
        sortOrder: m.sortOrder,
      })),
      targets: targets.map((t) => ({
        id: t.id,
        platform: t.platform,
        status: t.status.toUpperCase(),
        pageId: t.pageId,
        platformPostId: t.platformPostId,
        errorMessage: t.errorMessage,
      })),
    });
  }
}
