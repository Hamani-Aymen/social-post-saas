import { Module } from '@nestjs/common';
import { POST_REPOSITORY } from './domain/repositories/post.repository';
import { PrismaPostRepository } from './infrastructure/prisma-post.repository';
import { CreatePostUseCase } from './application/use-cases/create-post.use-case';
import { FindPostsByUserUseCase } from './application/use-cases/find-posts-by-user.use-case';
import { FindPostByIdUseCase } from './application/use-cases/find-post-by-id.use-case';
import { DeletePostUseCase } from './application/use-cases/delete-post.use-case';
import { UpdatePostUseCase } from './application/use-cases/update-post.use-case';
import { PostsController } from './presentation/posts.controller';

import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [PostsController],
  providers: [
    {
      provide: POST_REPOSITORY,
      useClass: PrismaPostRepository,
    },
    CreatePostUseCase,
    FindPostsByUserUseCase,
    FindPostByIdUseCase,
    UpdatePostUseCase,
    DeletePostUseCase,
  ],
})
export class PostsModule {}
