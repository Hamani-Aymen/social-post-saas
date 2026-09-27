import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthJwtVerifier } from './auth-jwt-verifier';
import { UserRepository } from '../../users/domain/repositories/user.repository';

describe('AuthJwtVerifier', () => {
  const userRepository = {
    findById: jest.fn(),
  } as unknown as jest.Mocked<UserRepository>;
  const jwtService = {
    verifyAsync: jest.fn(),
  } as unknown as jest.Mocked<JwtService>;

  let verifier: AuthJwtVerifier;

  beforeEach(() => {
    jest.clearAllMocks();
    verifier = new AuthJwtVerifier(jwtService, userRepository);
  });

  it('resolveFromPayload returns user id/email', async () => {
    userRepository.findById.mockResolvedValue({
      id: 'u1',
      email: 'a@b.c',
    } as never);
    await expect(verifier.resolveFromPayload({ sub: 'u1', email: 'a@b.c' })).resolves.toEqual({
      id: 'u1',
      email: 'a@b.c',
    });
  });

  it('verifyAccessToken rejects missing exp', async () => {
    jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', email: 'a@b.c' });
    await expect(verifier.verifyAccessToken('tok')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('verifyAccessToken returns exp when valid', async () => {
    jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', email: 'a@b.c', exp: 9999999999 });
    userRepository.findById.mockResolvedValue({ id: 'u1', email: 'a@b.c' } as never);
    await expect(verifier.verifyAccessToken('tok')).resolves.toEqual({
      id: 'u1',
      email: 'a@b.c',
      exp: 9999999999,
    });
  });

  it('verifyAccessToken rejects empty token', async () => {
    await expect(verifier.verifyAccessToken('')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
