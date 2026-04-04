import { CreatePostUseCase } from './create-post.use-case';
import { PostRepository } from '../../domain/repositories/post.repository';
import { Post } from '../../domain/entities/post.entity';

describe('CreatePostUseCase', () => {
  let useCase: CreatePostUseCase;
  let mockRepository: jest.Mocked<PostRepository>;

  beforeEach(() => {
    mockRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    useCase = new CreatePostUseCase(mockRepository);
  });

  it('should create a draft post', async () => {
    // Act
    const result = await useCase.execute({
      userId: 'user-123',
      content: 'Hello World',
    });

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe('DRAFT');
      expect(mockRepository.save).toHaveBeenCalledTimes(1);

      const savedPost = mockRepository.save.mock.calls[0][0] as Post;
      expect(savedPost.userId).toBe('user-123');
      expect(savedPost.content).toBe('Hello World');
    }
  });

  it('should return error for empty content', async () => {
    // Act
    const result = await useCase.execute({
      userId: 'user-123',
      content: '   ',
    });

    // Assert
    expect(result.ok).toBe(false);
  });
});
