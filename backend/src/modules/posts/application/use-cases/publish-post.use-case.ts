import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { isVideoPublishEnabledFlag } from '../../../../config/env.validation';
import {
  PUBLISH_ERROR_CODES,
  PublishFailureError,
} from '../../../integrations/domain/publish-failure.error';
import { FACEBOOK_PORT, FacebookPort } from '../../../integrations/domain/ports/facebook.port';
import {
  PAGE_REPOSITORY,
  PageRepository,
} from '../../../integrations/domain/repositories/page.repository';
import { Post } from '../../domain/entities/post.entity';
import { PostTarget } from '../../domain/entities/post-target.entity';
import { POST_REPOSITORY, PostRepository } from '../../domain/repositories/post.repository';
import {
  POST_TARGET_REPOSITORY,
  PostTargetRepository,
} from '../../domain/repositories/post-target.repository';
import {
  POST_MEDIA_REPOSITORY,
  PostMediaRepository,
} from '../../domain/repositories/post-media.repository';

export interface PublishPostInput {
  userId: string;
  postId: string;
  pageId: string;
}

export interface PublishPostOutput {
  postId: string;
  status: string;
  target: {
    id: string;
    platform: string;
    status: string;
    pageId: string | null;
    platformPostId: string | null;
    errorMessage: string | null;
  };
}

@Injectable()
export class PublishPostUseCase implements UseCase<PublishPostInput, Result<PublishPostOutput>> {
  private readonly logger = new Logger(PublishPostUseCase.name);

  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: PostRepository,
    @Inject(POST_TARGET_REPOSITORY)
    private readonly postTargetRepository: PostTargetRepository,
    @Inject(POST_MEDIA_REPOSITORY)
    private readonly postMediaRepository: PostMediaRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
    @Inject(FACEBOOK_PORT)
    private readonly facebook: FacebookPort,
    private readonly config: ConfigService,
  ) {}

  async execute(input: PublishPostInput): Promise<Result<PublishPostOutput>> {
    const post = await this.postRepository.findById(input.postId);
    if (!post || post.userId !== input.userId) {
      return err(new Error('Post not found'));
    }

    const page = await this.pageRepository.findById(input.pageId);
    if (!page || page.userId !== input.userId || page.status !== 'CONNECTED') {
      return err(new Error('Connected Page not found'));
    }

    const connected = await this.pageRepository.findConnectedByUserId(input.userId);
    if (!connected.some((p) => p.id === page.id)) {
      return err(new Error('pageId must match a connected Page for this seller'));
    }

    const existingTargets = await this.postTargetRepository.findByPostId(post.id);
    const forPage = existingTargets.filter(
      (t) => t.platform === 'facebook' && t.pageId === page.id,
    );
    // Active = publishing | published only — failed is excluded so retries work.
    const published = forPage.find((t) => t.status === 'published');
    if (published) {
      return ok(this.toOutput(post.id, published));
    }
    const inFlight = forPage.find((t) => t.status === 'publishing');
    if (inFlight) {
      return err(new Error('Publish already in progress'));
    }

    const media = await this.postMediaRepository.findByPostId(post.id);
    const videos = media.filter((m) => m.type === 'VIDEO');
    const photos = media.filter((m) => m.type === 'PHOTO');

    if (videos.length > 1) {
      return err(new Error('Only one video is allowed per post'));
    }
    if (videos.length === 1 && photos.length > 0) {
      return err(new Error('Cannot mix photos and video on the same post'));
    }
    if (
      videos.length === 1 &&
      !isVideoPublishEnabledFlag(this.config.get<string>('VIDEO_PUBLISH_ENABLED'))
    ) {
      return err(
        new PublishFailureError(
          'Video publish is temporarily disabled',
          PUBLISH_ERROR_CODES.VIDEO_PUBLISH_DISABLED,
        ),
      );
    }

    const targetId = randomUUID();
    const publishing = new PostTarget(
      targetId,
      post.id,
      'facebook',
      'publishing',
      page.id,
      null,
      null,
    );
    await this.postTargetRepository.save(publishing);

    let platformPostId: string;
    try {
      const result = await this.facebook.publishPost({
        pageAccessToken: page.accessToken,
        content: post.content,
        photoPaths: photos.map((m) => m.path),
        videoPath: videos[0]?.path ?? null,
      });
      platformPostId = result.platformPostId;
    } catch (e) {
      const failure =
        e instanceof PublishFailureError
          ? e
          : new PublishFailureError(e instanceof Error ? e.message : 'Publish failed');
      const message = failure.message;

      // Ghost risk only after Graph finish; pre-finish timeouts are incomplete sessions.
      if (
        failure.code === PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT &&
        failure.phase === 'poll'
      ) {
        this.logger.warn(
          `ghost_publish_suspected postId=${post.id} pageId=${page.id} graphVideoId=${failure.graphVideoId ?? 'unknown'}`,
        );
      }

      const failed = new PostTarget(
        targetId,
        post.id,
        'facebook',
        'failed',
        page.id,
        null,
        message,
      );
      await this.postTargetRepository.save(failed);
      return err(failure);
    }

    const publishedTarget = new PostTarget(
      targetId,
      post.id,
      'facebook',
      'published',
      page.id,
      platformPostId,
      null,
    );
    try {
      await this.postTargetRepository.save(publishedTarget);
      const now = new Date();
      await this.postRepository.update(
        new Post(
          post.id,
          post.content,
          'PUBLISHED',
          post.scheduledFor,
          post.userId,
          post.createdAt,
          now,
        ),
      );
    } catch (e) {
      // Meta already succeeded — do not mark target failed (would invite duplicate publish).
      this.logger.error(
        `Meta publish succeeded (${platformPostId}) but local persistence failed: ${
          e instanceof Error ? e.message : String(e)
        }`,
      );
    }

    return ok(this.toOutput(post.id, publishedTarget));
  }

  private toOutput(postId: string, target: PostTarget): PublishPostOutput {
    return {
      postId,
      status: target.status === 'published' ? 'PUBLISHED' : target.status.toUpperCase(),
      target: {
        id: target.id,
        platform: target.platform,
        status: target.status.toUpperCase(),
        pageId: target.pageId,
        platformPostId: target.platformPostId,
        errorMessage: target.errorMessage,
      },
    };
  }
}
