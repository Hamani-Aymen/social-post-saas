import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { UsersModule } from '../users/users.module';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { AuthController } from './presentation/auth.controller';
import { JwtStrategy } from './infrastructure/jwt.strategy';

/**
 * AuthModule
 *
 * Notice how it imports `UsersModule` because it needs `CreateUserUseCase`
 * and the `UserRepository` (provided via the UsersModule export or DI).
 *
 * WHY inject ConfigService into JwtModule?
 * - Hardcoding the secret (`secret: 'super-secret'`) is incredibly dangerous.
 * - This `registerAsync` pattern waits for the ConfigModule to load the `.env`
 *   file, and injects the `JWT_SECRET` dynamically.
 * - Same goes for the expiration time (signOptions.expiresIn).
 */
@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET', 'super-secret-dev-key'),
        // Phase 1 limits: 60 minutes.
        signOptions: { expiresIn: config.get<string>('JWT_ACCESS_EXPIRATION', '60m') as any },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [RegisterUseCase, LoginUseCase, JwtStrategy],
  exports: [PassportModule, JwtModule],
})
export class AuthModule {}
