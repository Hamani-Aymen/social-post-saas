import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * DatabaseModule provides PrismaService to the entire application.
 *
 * WHY @Global()?
 * - PrismaService needs to be available everywhere (UsersModule, PostsModule, AuthModule)
 *   without every module having to explicitly import DatabaseModule.
 * - This is the standard NestJS pattern for shared infrastructure providers.
 *
 * Alternative: import DatabaseModule explicitly in each feature module.
 * Rejected: Too verbose for a shared DB client that every module needs.
 *
 * Source:
 * - https://docs.nestjs.com/modules#global-modules
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
