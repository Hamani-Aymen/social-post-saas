import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRepository, USER_REPOSITORY } from '../../users/domain/repositories/user.repository';
import { JwtPayload } from '../domain/jwt-payload';

export interface AuthenticatedUser {
  id: string;
  email: string;
}

export interface AuthenticatedAccessToken extends AuthenticatedUser {
  /** Unix seconds — access tokens always carry exp (JWT_ACCESS_EXPIRATION). */
  exp: number;
}

/**
 * Single JWT + user resolver for HTTP (JwtStrategy) and WebSocket handshake (ADR-013).
 * No second secret or claim policy — JwtModule / JWT_SECRET only.
 */
@Injectable()
export class AuthJwtVerifier {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  /** Passport already verified the signature; resolve user from payload. */
  async resolveFromPayload(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload?.sub) {
      throw new UnauthorizedException();
    }
    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { id: user.id, email: user.email };
  }

  /**
   * Verify bearer/access token string (WS handshake.auth.token).
   * Missing/invalid/expired/no-exp → UnauthorizedException.
   */
  async verifyAccessToken(token: string): Promise<AuthenticatedAccessToken> {
    if (!token?.trim()) {
      throw new UnauthorizedException();
    }
    let payload: JwtPayload & { exp?: number };
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload & { exp?: number }>(token);
    } catch {
      throw new UnauthorizedException();
    }
    if (typeof payload.exp !== 'number') {
      throw new UnauthorizedException();
    }
    const user = await this.resolveFromPayload(payload);
    return { ...user, exp: payload.exp };
  }
}
