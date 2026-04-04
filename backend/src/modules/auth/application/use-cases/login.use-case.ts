import * as bcrypt from 'bcrypt';
import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import {
  UserRepository,
  USER_REPOSITORY,
} from '../../../users/domain/repositories/user.repository';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  accessToken: string;
  user: {
    id: string;
    email: string;
  };
}

/**
 * LoginUseCase
 *
 * WHY handle JWT generation here instead of the controller?
 * - Token generation IS business logic for an Auth module. It defines
 *   how identities are packed and transmitted.
 * - The controller just needs to take the output and return JSON to the client.
 *
 * Notice how this uses `UserRepository` from the Users Module. It doesn't
 * reinvent user lookup, it relies on the domain port.
 */
@Injectable()
export class LoginUseCase implements UseCase<LoginInput, Result<LoginOutput>> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(input: LoginInput): Promise<Result<LoginOutput>> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      return err(new Error('Invalid credentials')); // NEVER say "Email not found" for security
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
      return err(new Error('Invalid credentials')); // Same generic message
    }

    // Phase 1: Access Token only. (Refresh tokens deferred to Phase 2)
    // The payload (sub) is the user's ID. That's all we need.
    const payload = { sub: user.id, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload);

    return ok({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  }
}
