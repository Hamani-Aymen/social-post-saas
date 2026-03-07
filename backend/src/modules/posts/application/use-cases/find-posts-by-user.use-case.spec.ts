import { Test, TestingModule } from '@nestjs/testing';
import { FindPostsByUserUseCase } from './find-posts-by-user.use-case';
import { POST_REPOSITORY } from '../../domain/repositories/post.repository';
import { Post } from '../../domain/entities/post.entity';

describe('FindPostsByUserUseCase', () => {
  let useCase: FindPostsByUserUseCase;
  let mockRepository: any;

  beforeEach(async () => {
    mockRepository = {
      findByUserId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindPostsByUserUseCase,
        {
          provide: POST_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<FindPostsByUserUseCase>(FindPostsByUserUseCase);
  });

  it('should return empty list if user has no posts', async () => {
    mockRepository.findByUserId.mockResolvedValue([]);

    const result = await useCase.execute({ userId: 'user-1' });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.posts).toEqual([]);
    }
  });

  it('should return posts for user', async () => {
    const post = new Post('1', 'content', 'DRAFT', null, 'user-1', new Date(), new Date());
    mockRepository.findByUserId.mockResolvedValue([post]);

    const result = await useCase.execute({ userId: 'user-1' });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.posts).toHaveLength(1);
      expect(result.value.posts[0].id).toBe('1');
    }
  });
});
