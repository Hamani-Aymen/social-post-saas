import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { User } from '../../domain/entities/user.entity';
import { UserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository';

export interface CreateUserInput {
  email: string;
  password: string; // plain text — hashed here, NEVER stored
}

export interface CreateUserOutput {
  id: string;
  email: string;
  createdAt: Date;
}

/**
 * CreateUserUseCase
 *
 * WHY does hashing happen IN the use-case and not in the controller?
 * - The controller is the HTTP layer — it should only parse the request
 *   and return the response. Business logic (incl. password handling)
 *   belongs in the application layer.
 * - This keeps controllers thin and testable without HTTP overhead.
 *
 * WHY bcrypt specifically?
 * - bcrypt is a password-hashing algorithm designed to be SLOW
 *   (salt rounds = cost factor). Making brute-force attacks expensive.
 * - Alternatives: Argon2 (newer, more secure, NestJS supports it),
 *   scrypt (Node built-in). For Phase 1, bcrypt is the industry standard choice.
 *
 * Source:
 * - https://auth0.com/blog/hashing-in-action-understanding-bcrypt/
 * - https://www.npmjs.com/package/bcrypt
 */
@Injectable()
export class CreateUserUseCase implements UseCase<CreateUserInput, Result<CreateUserOutput>> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: CreateUserInput): Promise<Result<CreateUserOutput>> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      return err(new Error('A user with this email already exists'));
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = new User(randomUUID(), input.email, passwordHash, new Date());

    await this.userRepository.save(user);

    return ok({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    });
  }
}
