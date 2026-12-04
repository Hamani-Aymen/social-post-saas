import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { MediaStorageService, mediaTypeFromUploadPath } from '../../../media/media-storage.service';
import { Post, PostStatus } from '../../domain/entities/post.entity';
import { PostMedia, PostMediaType } from '../../domain/entities/post-media.entity';
import { PostRepository, POST_REPOSITORY } from '../../domain/repositories/post.repository';

export interface CreatePostInput {
  userId: string;
  content: string;
  scheduledFor?: Date;
  mediaPaths?: string[];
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
    private readonly mediaStorage: MediaStorageService,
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

    const rawPaths = input.mediaPaths ?? [];
    let validatedPaths: string[] = [];
    if (rawPaths.length > 0) {
      try {
        validatedPaths = rawPaths.map((p) => this.mediaStorage.assertSafeExistingUploadPath(p));
      } catch (e) {
        return err(e instanceof Error ? e : new Error('Invalid media path'));
      }
    }

    const types: PostMediaType[] = validatedPaths.map(mediaTypeFromUploadPath);
    const videoCount = types.filter((t) => t === 'VIDEO').length;
    if (videoCount > 1) {
      return err(new Error('Only one video is allowed per post'));
    }
    if (videoCount === 1 && types.length > 1) {
      return err(new Error('Cannot mix photos and video on the same post'));
    }

    try {
      if (validatedPaths.length === 0) {
        await this.postRepository.save(post);
      } else {
        const media = validatedPaths.map(
          (path, index) => new PostMedia(randomUUID(), post.id, types[index], path, index, now),
        );
        await this.postRepository.saveWithMedia(post, media);
      }
    } catch (e) {
      return err(e instanceof Error ? e : new Error('Failed to save post'));
    }

    return ok({
      id: post.id,
      status: post.status,
      scheduledFor: post.scheduledFor,
    });
  }
}
