import { ConnectPageUseCase } from './connect-page.use-case';
import { PageRepository } from '../../domain/repositories/page.repository';
import { FacebookPort } from '../../domain/ports/facebook.port';

describe('ConnectPageUseCase', () => {
  let useCase: ConnectPageUseCase;
  let pageRepository: jest.Mocked<PageRepository>;
  let facebook: jest.Mocked<FacebookPort>;

  beforeEach(() => {
    pageRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPlatformPageId: jest.fn(),
      findByUserId: jest.fn().mockResolvedValue([]),
      findConnectedByUserId: jest.fn(),
      countConnectedByUserId: jest.fn().mockResolvedValue(0),
      delete: jest.fn(),
    };
    facebook = {
      listAvailablePages: jest.fn().mockResolvedValue([
        {
          platformPageId: 'fake-page-setif',
          name: 'Boutique Demo Sétif',
          accessToken: 'tok',
        },
        {
          platformPageId: 'fake-page-eulma',
          name: 'El Eulma Store',
          accessToken: 'tok2',
        },
      ]),
      publishPost: jest.fn(),
      sendMessage: jest.fn(),
      resolveCustomerName: jest.fn(),
    };
    const facebookAuth = {
      upsert: jest.fn(),
      findByUserId: jest.fn().mockResolvedValue(null),
    };
    useCase = new ConnectPageUseCase(pageRepository, facebook, facebookAuth as any);
  });

  it('connects a page when under the v1.0 max of 1', async () => {
    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe('Boutique Demo Sétif');
      expect(pageRepository.save).toHaveBeenCalledTimes(1);
    }
  });

  it('rejects a second connected page under the v1.0 rule', async () => {
    pageRepository.countConnectedByUserId.mockResolvedValue(1);

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-eulma',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toContain('exactly one');
    }
  });
});
