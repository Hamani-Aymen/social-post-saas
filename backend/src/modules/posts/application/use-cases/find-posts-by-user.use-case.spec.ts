import { Test, TestingModule } from '@nestjs/testing';
import { FindPostsByUserUseCase } from './find-posts-by-user.use-case';
import { POST_REPOSITORY } from '../../domain/repositories/post.repository';
import { Post } from '../../domain/entities/post.entity';

/**
 * Unit tests for FindPostsByUserUseCase.
 *
 * The repository is mocked — these tests exercise the *use case logic only*:
 *   - Correct mapping of the repo result into PostResponse[].
 *   - Correct construction of PaginationMeta (especially totalPages).
 *   - Edge cases: empty data, page beyond data, zero total.
 *
 * The DTO-layer validation (limit=0, page<=0, limit>100) is intentionally NOT
 * tested here — it belongs to e2e or integration tests where the full
 * ValidationPipe is active. Unit tests should stay focused on one concern.
 *
 * SOURCE: NestJS Testing — https://docs.nestjs.com/fundamentals/testing
 */
describe('FindPostsByUserUseCase', () => {
  let useCase: FindPostsByUserUseCase;
  let mockRepository: {
    findByUserId: jest.Mock;
  };

  const makePost = (id: string, userId = 'user-1'): Post =>
    new Post(id, `content-${id}`, 'DRAFT', null, userId, new Date(), new Date());

  beforeEach(async () => {
    mockRepository = {
      findByUserId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindPostsByUserUseCase,
        { provide: POST_REPOSITORY, useValue: mockRepository },
      ],
    }).compile();

    useCase = module.get<FindPostsByUserUseCase>(FindPostsByUserUseCase);
  });

  // ---------------------------------------------------------------------------
  // Basic happy paths
  // ---------------------------------------------------------------------------

  it('should return an empty list with zero meta when user has no posts', async () => {
    mockRepository.findByUserId.mockResolvedValue({ posts: [], total: 0 });

    const result = await useCase.execute({ userId: 'user-1', page: 1, limit: 20 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.posts).toEqual([]);
    expect(result.value.meta).toEqual({
      total: 0,
      page: 1,
      limit: 20,
      // Math.ceil(0 / 20) = 0 — zero pages of content, not 1.
      totalPages: 0,
    });
  });

  it('should return posts with correct response shape and meta', async () => {
    const post = makePost('1');
    mockRepository.findByUserId.mockResolvedValue({ posts: [post], total: 1 });

    const result = await useCase.execute({ userId: 'user-1', page: 1, limit: 20 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.posts).toHaveLength(1);
    expect(result.value.posts[0]).toMatchObject({
      id: '1',
      content: 'content-1',
      status: 'DRAFT',
    });

    expect(result.value.meta).toEqual({
      total: 1,
      page: 1,
      limit: 20,
      totalPages: 1,
    });
  });

  it('should compute totalPages correctly using Math.ceil', async () => {
    // 3 posts, limit 2 → totalPages = Math.ceil(3/2) = 2
    const posts = [makePost('1'), makePost('2')]; // simulated page 1 slice
    mockRepository.findByUserId.mockResolvedValue({ posts, total: 3 });

    const result = await useCase.execute({ userId: 'user-1', page: 1, limit: 2 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.meta.total).toBe(3);
    expect(result.value.meta.limit).toBe(2);
    expect(result.value.meta.totalPages).toBe(2);
  });

  // ---------------------------------------------------------------------------
  // Edge case: page beyond available data
  // --- Expected: posts=[], meta still reflects real total, HTTP 200
  // The use case doesn't error — "no results on this page" is valid,
  // not an exceptional state. The repository handles the skip/take and
  // simply returns an empty slice.
  // ---------------------------------------------------------------------------

  it('should return empty posts array when page exceeds total data', async () => {
    // total=3, page=10, limit=20 → skip=180, nothing to return
    mockRepository.findByUserId.mockResolvedValue({ posts: [], total: 3 });

    const result = await useCase.execute({ userId: 'user-1', page: 10, limit: 20 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.posts).toEqual([]);
    expect(result.value.meta).toEqual({
      total: 3,
      page: 10,
      limit: 20,
      // Math.ceil(3/20) = 1 — there is 1 real page, but we are on page 10.
      totalPages: 1,
    });
  });

  // ---------------------------------------------------------------------------
  // Edge case: exactly one full page of data
  // ---------------------------------------------------------------------------

  it('should return totalPages=1 when total equals limit exactly', async () => {
    const posts = [makePost('1'), makePost('2')];
    mockRepository.findByUserId.mockResolvedValue({ posts, total: 2 });

    const result = await useCase.execute({ userId: 'user-1', page: 1, limit: 2 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.meta.totalPages).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // Verify the repository is called with the correct pagination params
  // ---------------------------------------------------------------------------

  it('should pass page and limit to the repository correctly', async () => {
    mockRepository.findByUserId.mockResolvedValue({ posts: [], total: 0 });

    await useCase.execute({ userId: 'user-42', page: 3, limit: 10 });

    expect(mockRepository.findByUserId).toHaveBeenCalledWith('user-42', {
      page: 3,
      limit: 10,
    });
  });
});
