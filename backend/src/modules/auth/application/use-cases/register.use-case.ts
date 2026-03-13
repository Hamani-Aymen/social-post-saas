import { Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result } from 'common/types/result';
import {
  CreateUserUseCase,
  CreateUserInput,
  CreateUserOutput,
} from '../../../users/application/use-cases/create-user.use-case';

export type RegisterInput = CreateUserInput;
export type RegisterOutput = CreateUserOutput;

/**
 * RegisterUseCase
 *
 * WHY have a separate use-case for Registration when we already have CreateUserUseCase?
 * - CreateUser is a pure *domain* operation (making a user).
 * - Registration is an *auth* operation. Right now it just calls CreateUser.
 *   But in Phase 2 or 3, Registration might also:
 *   - Send a welcome email.
 *   - Create a default tenant/workspace for the user.
 *   - Fire an analytics event.
 * - Keeping them separate means the Auth layer handles "onboarding" flows,
 *   while the Users layer just handles pure data management.
 */
@Injectable()
export class RegisterUseCase implements UseCase<RegisterInput, Result<RegisterOutput>> {
  constructor(private readonly createUser: CreateUserUseCase) {}

  async execute(input: RegisterInput): Promise<Result<RegisterOutput>> {
    return this.createUser.execute(input);
  }
}
