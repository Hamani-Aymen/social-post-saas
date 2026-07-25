import { PublishPostUseCase } from './publish-post.use-case';
import { Post } from '../../domain/entities/post.entity';
import { PostTarget } from '../../domain/entities/post-target.entity';
import { Page } from '../../../integrations/domain/entities/page.entity';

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
});
