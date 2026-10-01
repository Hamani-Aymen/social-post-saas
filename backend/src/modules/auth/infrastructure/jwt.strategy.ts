import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthJwtVerifier } from './auth-jwt-verifier';
import { JwtPayload } from '../domain/jwt-payload';

export type { JwtPayload } from '../domain/jwt-payload';

/**
 * JwtStrategy — HTTP Bearer extract + signature verify (Passport).
 * User resolution delegates to AuthJwtVerifier (shared with WS).
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly authJwtVerifier: AuthJwtVerifier,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    return this.authJwtVerifier.resolveFromPayload(payload);
  }
}
