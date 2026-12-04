import { CreatePostUseCase } from './create-post.use-case';
import { PostRepository } from '../../domain/repositories/post.repository';
import { MediaStorageService } from '../../../media/media-storage.service';
import { Post } from '../../domain/entities/post.entity';

describe('CreatePostUseCase', () => {
  let useCase: CreatePostUseCase;
  let mockRepository: jest.Mocked<PostRepository>;
  let mockMediaStorage: {
    assertSafeExistingUploadPath: jest.Mock;
  };

  beforeEach(() => {
    mockRepository = {
      save: jest.fn(),
      saveWithMedia: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    mockMediaStorage = {
      assertSafeExistingUploadPath: jest.fn((p: string) => p),
    };
    useCase = new CreatePostUseCase(
      mockRepository,
      mockMediaStorage as unknown as MediaStorageService,
    );
  });

  it('should create a draft post', async () => {
    const result = await useCase.execute({
      userId: 'user-123',
      content: 'Hello World',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe('DRAFT');
      expect(mockRepository.save).toHaveBeenCalledTimes(1);

      const savedPost = mockRepository.save.mock.calls[0][0] as Post;
      expect(savedPost.userId).toBe('user-123');
      expect(savedPost.content).toBe('Hello World');
    }
    expect(mockRepository.saveWithMedia).not.toHaveBeenCalled();
  });

  it('should attach media paths when provided', async () => {
    const pathA = 'uploads/11111111-1111-1111-1111-111111111111.jpg';
    const pathB = 'uploads/22222222-2222-2222-2222-222222222222.jpg';
    mockMediaStorage.assertSafeExistingUploadPath
      .mockReturnValueOnce(pathA)
      .mockReturnValueOnce(pathB);

    const result = await useCase.execute({
      userId: 'user-123',
      content: 'With photos',
      mediaPaths: [pathA, pathB],
    });

    expect(result.ok).toBe(true);
    expect(mockRepository.saveWithMedia).toHaveBeenCalledTimes(1);
    const [, savedMedia] = mockRepository.saveWithMedia.mock.calls[0];
    expect(savedMedia).toHaveLength(2);
    expect(savedMedia[0].path).toBe(pathA);
    expect(savedMedia[0].type).toBe('PHOTO');
    expect(mockMediaStorage.assertSafeExistingUploadPath).toHaveBeenCalledTimes(2);
  });

  it('should reject mixed photo and video paths', async () => {
    const photo = 'uploads/11111111-1111-1111-1111-111111111111.jpg';
    const video = 'uploads/22222222-2222-2222-2222-222222222222.mp4';
    mockMediaStorage.assertSafeExistingUploadPath
      .mockReturnValueOnce(photo)
      .mockReturnValueOnce(video);

    const result = await useCase.execute({
      userId: 'user-123',
      content: 'Mixed',
      mediaPaths: [photo, video],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/mix/i);
    }
    expect(mockRepository.saveWithMedia).not.toHaveBeenCalled();
  });

  it('should attach a single video as VIDEO type', async () => {
    const video = 'uploads/22222222-2222-2222-2222-222222222222.mp4';
    mockMediaStorage.assertSafeExistingUploadPath.mockReturnValueOnce(video);

    const result = await useCase.execute({
      userId: 'user-123',
      content: 'Video post',
      mediaPaths: [video],
    });

    expect(result.ok).toBe(true);
    const [, savedMedia] = mockRepository.saveWithMedia.mock.calls[0];
    expect(savedMedia).toHaveLength(1);
    expect(savedMedia[0].type).toBe('VIDEO');
  });

  it('should return error for empty content', async () => {
    const result = await useCase.execute({
      userId: 'user-123',
      content: '   ',
    });

    expect(result.ok).toBe(false);
  });

  it('should return error for invalid media path', async () => {
    mockMediaStorage.assertSafeExistingUploadPath.mockImplementation(() => {
      throw new Error('Invalid media path');
    });

    const result = await useCase.execute({
      userId: 'user-123',
      content: 'Bad media',
      mediaPaths: ['uploads/evil.jpg'],
    });

    expect(result.ok).toBe(false);
    expect(mockRepository.saveWithMedia).not.toHaveBeenCalled();
  });
});
