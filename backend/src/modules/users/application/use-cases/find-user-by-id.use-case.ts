import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { User } from '../../domain/entities/user.entity';
import { UserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository';

export interface FindUserByIdInput {
  id: string;
}

export type FindUserByIdOutput = {
  id: string;
  email: string;
  createdAt: Date;
};

@Injectable()
export class FindUserByIdUseCase implements UseCase<FindUserByIdInput, Result<FindUserByIdOutput>> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: FindUserByIdInput): Promise<Result<FindUserByIdOutput>> {
    const user: User | null = await this.userRepository.findById(input.id);
    if (!user) {
      return err(new Error('User not found'));
    }

    return ok({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    });
  }
}
