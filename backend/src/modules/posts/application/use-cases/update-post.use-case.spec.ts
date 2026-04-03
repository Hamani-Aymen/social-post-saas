import { Test, TestingModule } from '@nestjs/testing';
import { UpdatePostUseCase } from './update-post.use-case';
import { POST_REPOSITORY } from '../../domain/repositories/post.repository';
import { Post } from '../../domain/entities/post.entity';

describe('UpdatePostUseCase', () => {
  let useCase: UpdatePostUseCase;
  let mockRepository: any;

  const existingPost = new Post(
    'post-1',
    'Original content',
    'DRAFT',
    null,
    'user-1',
    new Date('2026-01-01'),
    new Date('2026-01-01'),
  );

  beforeEach(async () => {
    mockRepository = {
      findById: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdatePostUseCase,
        {
          provide: POST_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<UpdatePostUseCase>(UpdatePostUseCase);
  });

  it('should return error if post not found', async () => {
    mockRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute({
      postId: 'non-existent',
      userId: 'user-1',
      content: 'Updated',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Post not found');
    }
  });

  it('should return error if post belongs to another user', async () => {
    mockRepository.findById.mockResolvedValue(existingPost);

    const result = await useCase.execute({
      postId: 'post-1',
      userId: 'other-user',
      content: 'Updated',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Unauthorized to update this post');
    }
  });

  it('should return error if no fields to update', async () => {
    mockRepository.findById.mockResolvedValue(existingPost);

    const result = await useCase.execute({
      postId: 'post-1',
      userId: 'user-1',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('No fields to update');
    }
  });

  it('should return error if content is empty after trim', async () => {
    mockRepository.findById.mockResolvedValue(existingPost);

    const result = await useCase.execute({
      postId: 'post-1',
      userId: 'user-1',
      content: '   ',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Content cannot be empty');
    }
  });

  it('should update content successfully', async () => {
    mockRepository.findById.mockResolvedValue(existingPost);
    mockRepository.update.mockResolvedValue(undefined);

    const result = await useCase.execute({
      postId: 'post-1',
      userId: 'user-1',
      content: 'Updated content',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.content).toBe('Updated content');
      expect(result.value.status).toBe('DRAFT');
    }
    expect(mockRepository.update).toHaveBeenCalledTimes(1);
  });

  it('should set status to SCHEDULED when scheduledFor is provided', async () => {
    mockRepository.findById.mockResolvedValue(existingPost);
    mockRepository.update.mockResolvedValue(undefined);

    const futureDate = new Date('2026-12-01');
    const result = await useCase.execute({
      postId: 'post-1',
      userId: 'user-1',
      scheduledFor: futureDate,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe('SCHEDULED');
      expect(result.value.scheduledFor).toEqual(futureDate);
    }
  });

  it('should set status to DRAFT when scheduledFor is explicitly removed', async () => {
    const scheduledPost = new Post(
      'post-2',
      'Scheduled content',
      'SCHEDULED',
      new Date('2026-12-01'),
      'user-1',
      new Date('2026-01-01'),
      new Date('2026-01-01'),
    );
    mockRepository.findById.mockResolvedValue(scheduledPost);
    mockRepository.update.mockResolvedValue(undefined);

    const result = await useCase.execute({
      postId: 'post-2',
      userId: 'user-1',
      scheduledFor: null,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe('DRAFT');
      expect(result.value.scheduledFor).toBeNull();
    }
  });
});
