import { Test, TestingModule } from '@nestjs/testing';
import { DeletePostUseCase } from './delete-post.use-case';
import { POST_REPOSITORY } from '../../domain/repositories/post.repository';
import { Post } from '../../domain/entities/post.entity';

describe('DeletePostUseCase', () => {
  let useCase: DeletePostUseCase;
  let mockRepository: any;

  beforeEach(async () => {
    mockRepository = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeletePostUseCase,
        {
          provide: POST_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<DeletePostUseCase>(DeletePostUseCase);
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
      expect(result.error.message).toBe('Unauthorized to delete this post');
    }
  });

  it('should delete post if authorized', async () => {
    const post = new Post('1', 'content', 'DRAFT', null, 'user-1', new Date(), new Date());
    mockRepository.findById.mockResolvedValue(post);
    mockRepository.delete.mockResolvedValue(undefined);

    const result = await useCase.execute({ postId: '1', userId: 'user-1' });

    expect(result.ok).toBe(true);
    expect(mockRepository.delete).toHaveBeenCalledWith('1');
  });
});
