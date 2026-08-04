import { Logger } from '@nestjs/common';
import { PublishPostUseCase } from './publish-post.use-case';
import { Post } from '../../domain/entities/post.entity';
import { PostMedia } from '../../domain/entities/post-media.entity';
import { PostTarget } from '../../domain/entities/post-target.entity';
import { Page } from '../../../integrations/domain/entities/page.entity';
import {
  PUBLISH_ERROR_CODES,
  PublishFailureError,
} from '../../../integrations/domain/publish-failure.error';

describe('PublishPostUseCase', () => {
  const now = new Date();

  function baseMocks(post: Post, page: Page | null) {
    return {
      postRepository: {
        findById: jest.fn().mockResolvedValue(post),
        update: jest.fn(),
        save: jest.fn(),
        saveWithMedia: jest.fn(),
        findByUserId: jest.fn(),
        delete: jest.fn(),
      },
      postTargetRepository: {
        save: jest.fn(),
        findById: jest.fn(),
        findByPostId: jest.fn().mockResolvedValue([]),
        delete: jest.fn(),
      },
      postMediaRepository: {
        findByPostId: jest.fn().mockResolvedValue([]),
        saveMany: jest.fn(),
        deleteByPostId: jest.fn(),
      },
      pageRepository: {
        findById: jest.fn().mockResolvedValue(page),
        findByPlatformPageId: jest.fn(),
        findConnectedByUserId: jest.fn().mockResolvedValue(page ? [page] : []),
        save: jest.fn(),
        findByUserId: jest.fn(),
        countConnectedByUserId: jest.fn(),
        delete: jest.fn(),
      },
      facebook: {
        listAvailablePages: jest.fn(),
        publishPost: jest.fn().mockResolvedValue({ platformPostId: 'fb_123' }),
        sendMessage: jest.fn(),
        resolveCustomerName: jest.fn(),
      },
    };
  }

  it('publishes via FacebookPort and marks post PUBLISHED', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe('PUBLISHED');
      expect(result.value.target.platformPostId).toBe('fb_123');
    }
    expect(mocks.facebook.publishPost).toHaveBeenCalledTimes(1);
    expect(mocks.postTargetRepository.save).toHaveBeenCalledTimes(2);
    expect(mocks.postRepository.update).toHaveBeenCalledTimes(1);
  });

  it('rejects when pageId is not a connected page', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const mocks = baseMocks(post, null);
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'missing',
    });

    expect(result.ok).toBe(false);
  });

  it('returns existing published target without calling Meta again', async () => {
    const post = new Post('post-1', 'Hello', 'PUBLISHED', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    mocks.postTargetRepository.findByPostId.mockResolvedValue([
      new PostTarget('t1', 'post-1', 'facebook', 'published', 'page-1', 'fb_existing', null),
    ]);
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.target.platformPostId).toBe('fb_existing');
    }
    expect(mocks.facebook.publishPost).not.toHaveBeenCalled();
  });

  it('allows retry after failed target', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    mocks.postTargetRepository.findByPostId.mockResolvedValue([
      new PostTarget('t-fail', 'post-1', 'facebook', 'failed', 'page-1', null, 'boom'),
    ]);
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(true);
    expect(mocks.facebook.publishPost).toHaveBeenCalledTimes(1);
  });

  it('does not mark failed when Meta succeeded but local save fails', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    mocks.postTargetRepository.save
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('db down'));
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.target.status).toBe('PUBLISHED');
    }
    const statuses = mocks.postTargetRepository.save.mock.calls.map(
      (c) => (c[0] as PostTarget).status,
    );
    expect(statuses).toEqual(['publishing', 'published']);
    expect(statuses).not.toContain('failed');
  });

  it('rejects VIDEO when VIDEO_PUBLISH_ENABLED=false', async () => {
    const prev = process.env.VIDEO_PUBLISH_ENABLED;
    process.env.VIDEO_PUBLISH_ENABLED = 'false';
    try {
      const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
      const page = new Page(
        'page-1',
        'user-1',
        'fake-page-setif',
        'Boutique Demo Sétif',
        'tok',
        'CONNECTED',
        now,
        now,
        now,
      );
      const mocks = baseMocks(post, page);
      mocks.postMediaRepository.findByPostId.mockResolvedValue([
        new PostMedia(
          'm1',
          'post-1',
          'VIDEO',
          'uploads/11111111-1111-1111-1111-111111111111.mp4',
          0,
          now,
        ),
      ]);
      const useCase = new PublishPostUseCase(
        mocks.postRepository,
        mocks.postTargetRepository,
        mocks.postMediaRepository,
        mocks.pageRepository,
        mocks.facebook,
      );

      const result = await useCase.execute({
        userId: 'user-1',
        postId: 'post-1',
        pageId: 'page-1',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toMatch(/temporarily disabled/i);
      }
      expect(mocks.facebook.publishPost).not.toHaveBeenCalled();
    } finally {
      if (prev === undefined) {
        delete process.env.VIDEO_PUBLISH_ENABLED;
      } else {
        process.env.VIDEO_PUBLISH_ENABLED = prev;
      }
    }
  });

  it('passes VIDEO_PROCESSING_TIMEOUT code and logs ghost_publish_suspected', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    mocks.postMediaRepository.findByPostId.mockResolvedValue([
      new PostMedia(
        'm1',
        'post-1',
        'VIDEO',
        'uploads/11111111-1111-1111-1111-111111111111.mp4',
        0,
        now,
      ),
    ]);
    mocks.facebook.publishPost.mockRejectedValue(
      new PublishFailureError(
        'Video processing timed out after upload',
        PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
        'vid-ghost',
        'poll',
      ),
    );
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(PublishFailureError);
      expect((result.error as PublishFailureError).code).toBe(
        PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
      );
    }
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('ghost_publish_suspected'));
    warnSpy.mockRestore();
  });

  it('does not log ghost_publish_suspected on pre-finish transfer timeout', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    mocks.postMediaRepository.findByPostId.mockResolvedValue([
      new PostMedia(
        'm1',
        'post-1',
        'VIDEO',
        'uploads/11111111-1111-1111-1111-111111111111.mp4',
        0,
        now,
      ),
    ]);
    mocks.facebook.publishPost.mockRejectedValue(
      new PublishFailureError(
        'Video upload timed out during transfer',
        PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
        'vid-incomplete',
        'transfer',
      ),
    );
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect((result.error as PublishFailureError).code).toBe(
        PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
      );
      expect((result.error as PublishFailureError).phase).toBe('transfer');
    }
    expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('ghost_publish_suspected'));
    warnSpy.mockRestore();
  });

  it('publishes video path via FacebookPort', async () => {
    const post = new Post('post-1', 'Hello', 'DRAFT', null, 'user-1', now, now);
    const page = new Page(
      'page-1',
      'user-1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    const mocks = baseMocks(post, page);
    mocks.postMediaRepository.findByPostId.mockResolvedValue([
      new PostMedia(
        'm1',
        'post-1',
        'VIDEO',
        'uploads/11111111-1111-1111-1111-111111111111.mp4',
        0,
        now,
      ),
    ]);
    const useCase = new PublishPostUseCase(
      mocks.postRepository,
      mocks.postTargetRepository,
      mocks.postMediaRepository,
      mocks.pageRepository,
      mocks.facebook,
    );

    const result = await useCase.execute({
      userId: 'user-1',
      postId: 'post-1',
      pageId: 'page-1',
    });

    expect(result.ok).toBe(true);
    expect(mocks.facebook.publishPost).toHaveBeenCalledWith(
      expect.objectContaining({
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
        photoPaths: [],
      }),
    );
  });
});
