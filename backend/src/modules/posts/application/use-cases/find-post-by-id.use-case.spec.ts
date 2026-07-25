import { Test, TestingModule } from '@nestjs/testing';
import { FindPostByIdUseCase } from './find-post-by-id.use-case';
import { POST_REPOSITORY } from '../../domain/repositories/post.repository';
import { POST_MEDIA_REPOSITORY } from '../../domain/repositories/post-media.repository';
import { POST_TARGET_REPOSITORY } from '../../domain/repositories/post-target.repository';
import { Post } from '../../domain/entities/post.entity';

describe('FindPostByIdUseCase', () => {
  let useCase: FindPostByIdUseCase;
  let mockRepository: { findById: jest.Mock };
  let mockMediaRepository: { findByPostId: jest.Mock };
  let mockTargetRepository: { findByPostId: jest.Mock };

  beforeEach(async () => {
    mockRepository = { findById: jest.fn() };
    mockMediaRepository = { findByPostId: jest.fn().mockResolvedValue([]) };
    mockTargetRepository = { findByPostId: jest.fn().mockResolvedValue([]) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindPostByIdUseCase,
        { provide: POST_REPOSITORY, useValue: mockRepository },
        { provide: POST_MEDIA_REPOSITORY, useValue: mockMediaRepository },
        { provide: POST_TARGET_REPOSITORY, useValue: mockTargetRepository },
      ],
    }).compile();

    useCase = module.get<FindPostByIdUseCase>(FindPostByIdUseCase);
  });

  it('should return error if post not found', async () => {
    mockRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute({ postId: '1', userId: 'user-1' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Post not found');
    }
  });

  it('should return error if post belongs to another user', async () => {
    const post = new Post('1', 'content', 'DRAFT', null, 'other-user', new Date(), new Date());
    mockRepository.findById.mockResolvedValue(post);

    const result = await useCase.execute({ postId: '1', userId: 'user-1' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Unauthorized to view this post');
    }
  });

  it('should return post if authorized', async () => {
    const post = new Post('1', 'content', 'DRAFT', null, 'user-1', new Date(), new Date());
    mockRepository.findById.mockResolvedValue(post);

    const result = await useCase.execute({ postId: '1', userId: 'user-1' });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe('1');
      expect(result.value.media).toEqual([]);
      expect(result.value.targets).toEqual([]);
    }
  });
});
