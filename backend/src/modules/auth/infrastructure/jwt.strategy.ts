import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserRepository, USER_REPOSITORY } from '../../users/domain/repositories/user.repository';

export interface JwtPayload {
  sub: string;
  email: string;
}

/**
 * JwtStrategy
 *
 * WHY a Passport strategy instead of a custom middleware?
 * - NestJS integrates seamlessly with Passport.
 * - This class parses the "Authorization: Bearer <token>" header AUTOMATICALLY.
 * - It verifies the signature against JWT_SECRET automatically.
 * - If valid, it calls the `validate()` method below where we check if the user STILL exists.
 * - The return value of `validate()` is injected into the Request object as `req.user`.
 *
 * This allows the `@CurrentUser()` decorator we wrote earlier to grab it easily.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'JWT_SECRET',
        'social-post-saas-dev-secret-key-32-chars-long',
      ), // fallback for local dev only
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userRepository.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException();
    }

    // This object becomes `req.user`
    return {
      id: user.id,
      email: user.email,
    };
  }
}
