import { Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Page } from '../../domain/entities/page.entity';
import { FacebookPort } from '../../domain/ports/facebook.port';
import { PageRepository } from '../../domain/repositories/page.repository';
import {
  PAGE_USER_PLATFORM_UNIQUE_INDEX,
  classifyPageUniqueViolation,
  isPrismaP2002,
} from '../page-unique-violation';
import { ConnectPageUseCase } from './connect-page.use-case';

const STABLE = 'Failed to subscribe the Facebook Page for Messenger. Please retry connect.';
const SAVE_ERROR = 'Failed to save the Facebook Page connection. Please retry.';

function p2002(target: unknown): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
    meta: target === undefined ? {} : { target },
  });
}

describe('ConnectPageUseCase', () => {
  let useCase: ConnectPageUseCase;
  let pageRepository: jest.Mocked<PageRepository>;
  let facebook: jest.Mocked<FacebookPort>;
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;

  const now = new Date('2026-08-09T12:00:00Z');

  beforeEach(() => {
    pageRepository = {
      save: jest.fn().mockResolvedValue(undefined),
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
        {
          platformPageId: 'empty-token-page',
          name: 'Empty',
          accessToken: '   ',
        },
      ]),
      publishPost: jest.fn(),
      sendMessage: jest.fn(),
      resolveCustomerName: jest.fn(),
      subscribePageMessages: jest.fn().mockResolvedValue(undefined),
    };
    const facebookAuth = {
      upsert: jest.fn(),
      findByUserId: jest.fn().mockResolvedValue(null),
    };
    useCase = new ConnectPageUseCase(pageRepository, facebook, facebookAuth as never);
    logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    logSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('new connect: subscribe ok + save ok', async () => {
    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe('Boutique Demo Sétif');
    }
    expect(facebook.subscribePageMessages).toHaveBeenCalledWith({
      platformPageId: 'fake-page-setif',
      pageAccessToken: 'tok',
    });
    expect(pageRepository.save).toHaveBeenCalledTimes(1);
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('branch=new'));
  });

  it('rejects a second connected page under the v1.0 rule without Graph subscribe', async () => {
    pageRepository.countConnectedByUserId.mockResolvedValue(1);

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-eulma',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toContain('exactly one');
    }
    expect(facebook.subscribePageMessages).not.toHaveBeenCalled();
    expect(pageRepository.save).not.toHaveBeenCalled();
  });

  it('empty token → STABLE; no Graph subscribe', async () => {
    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'empty-token-page',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(STABLE);
    }
    expect(facebook.subscribePageMessages).not.toHaveBeenCalled();
  });

  it('new connect subscribe fail → STABLE; no save', async () => {
    facebook.subscribePageMessages.mockRejectedValue(new Error('graph boom'));

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(STABLE);
    }
    expect(pageRepository.save).not.toHaveBeenCalled();
  });

  it('new connect subscribe ok + save non-P2002 fail → SAVE_ERROR + subscribe_ok_save_failed', async () => {
    pageRepository.save.mockRejectedValue(new Error('disk full secret details'));

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(SAVE_ERROR);
      expect(result.error.message).not.toContain('disk');
    }
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('subscribe_ok_save_failed'));
  });

  it('P2002 expected + reload CONNECTED → ok existing', async () => {
    const existing = new Page(
      'page-1',
      'u1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'old-tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    pageRepository.save.mockRejectedValue(p2002(['userId', 'platformPageId']));
    pageRepository.findByUserId.mockResolvedValueOnce([]).mockResolvedValueOnce([existing]);

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe('page-1');
      expect(result.value.name).toBe('Boutique Demo Sétif');
    }
    expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('subscribe_ok_save_failed'));
  });

  it('P2002 ambiguous (absent target) + reload CONNECTED → ok existing', async () => {
    const existing = new Page(
      'page-1',
      'u1',
      'fake-page-setif',
      'Boutique Demo Sétif',
      'old-tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    pageRepository.save.mockRejectedValue(p2002(undefined));
    pageRepository.findByUserId.mockResolvedValueOnce([]).mockResolvedValueOnce([existing]);

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(true);
  });

  it('P2002 + reload miss → SAVE_ERROR', async () => {
    pageRepository.save.mockRejectedValue(p2002([PAGE_USER_PLATFORM_UNIQUE_INDEX]));
    pageRepository.findByUserId.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(SAVE_ERROR);
    }
  });

  it('P2002 + reload throws → SAVE_ERROR; no DB message leak', async () => {
    pageRepository.save.mockRejectedValue(p2002(['userId', 'platformPageId']));
    pageRepository.findByUserId
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error('connection reset prisma internals'));

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(SAVE_ERROR);
      expect(result.error.message).not.toContain('prisma');
      expect(result.error.message).not.toContain('connection reset');
    }
  });

  it('P2002 unrelated meta.target → SAVE_ERROR', async () => {
    pageRepository.save.mockRejectedValue(p2002(['someOtherField']));

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(SAVE_ERROR);
    }
    expect(pageRepository.findByUserId).toHaveBeenCalledTimes(1);
  });

  it('reconcile success: subscribe with fresh token; never save/delete', async () => {
    const existing = new Page(
      'page-1',
      'u1',
      'fake-page-setif',
      'Old Name',
      'stale-tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    pageRepository.findByUserId.mockResolvedValue([existing]);
    pageRepository.countConnectedByUserId.mockResolvedValue(1);

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe('page-1');
      expect(result.value.name).toBe('Old Name');
    }
    expect(facebook.subscribePageMessages).toHaveBeenCalledWith({
      platformPageId: 'fake-page-setif',
      pageAccessToken: 'tok',
    });
    expect(pageRepository.save).not.toHaveBeenCalled();
    expect(pageRepository.delete).not.toHaveBeenCalled();
    expect(pageRepository.countConnectedByUserId).not.toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('branch=reconcile'));
  });

  it('reconcile subscribe fail → STABLE; existing CONNECTED unchanged', async () => {
    const existing = new Page(
      'page-1',
      'u1',
      'fake-page-setif',
      'Old Name',
      'stale-tok',
      'CONNECTED',
      now,
      now,
      now,
    );
    pageRepository.findByUserId.mockResolvedValue([existing]);
    facebook.subscribePageMessages.mockRejectedValue(new Error('graph'));

    const result = await useCase.execute({
      userId: 'u1',
      platformPageId: 'fake-page-setif',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe(STABLE);
    }
    expect(pageRepository.save).not.toHaveBeenCalled();
  });
});

describe('page-unique-violation helpers', () => {
  it('isPrismaP2002 detects code only (duck-typed, no Prisma import in helper)', () => {
    expect(isPrismaP2002(p2002(['userId']))).toBe(true);
    expect(isPrismaP2002({ code: 'P2002', meta: { target: ['userId'] } })).toBe(true);
    expect(isPrismaP2002(new Error('P2002'))).toBe(false);
    expect(isPrismaP2002({ code: 'P2003' })).toBe(false);
  });

  it('classifies expected, unrelated, ambiguous', () => {
    expect(classifyPageUniqueViolation(p2002(['userId', 'platformPageId']))).toBe('expected');
    expect(classifyPageUniqueViolation(p2002(PAGE_USER_PLATFORM_UNIQUE_INDEX))).toBe('expected');
    expect(classifyPageUniqueViolation(p2002(['email']))).toBe('unrelated');
    expect(classifyPageUniqueViolation(p2002(undefined))).toBe('ambiguous');
    expect(classifyPageUniqueViolation({ code: 'P2002' })).toBe('ambiguous');
    expect(classifyPageUniqueViolation(p2002(42))).toBe('ambiguous');
  });
});
