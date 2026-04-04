import { Module } from '@nestjs/common';
import { USER_REPOSITORY } from './domain/repositories/user.repository';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { FindUserByIdUseCase } from './application/use-cases/find-user-by-id.use-case';
import { UsersController } from './presentation/users.controller';

/**
 * UsersModule
 *
 * This binds the interfaces to their implementations.
 * Notice we use a custom provider for USER_REPOSITORY.
 * This tells NestJS: "Whenever someone asks for USER_REPOSITORY, give them PrismaUserRepository."
 *
 * We EXPORT CreateUserUseCase and FindUserByIdUseCase so the AuthModule
 * can orchestrate registration and token generation.
 */
@Module({
  controllers: [UsersController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    CreateUserUseCase,
    FindUserByIdUseCase,
  ],
  exports: [CreateUserUseCase, FindUserByIdUseCase, USER_REPOSITORY],
})
export class UsersModule {}
