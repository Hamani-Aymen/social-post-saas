import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { MediaModule } from '../media/media.module';
import { POST_REPOSITORY } from './domain/repositories/post.repository';
import { POST_TARGET_REPOSITORY } from './domain/repositories/post-target.repository';
import { POST_MEDIA_REPOSITORY } from './domain/repositories/post-media.repository';
import { PrismaPostRepository } from './infrastructure/prisma-post.repository';
import { PrismaPostTargetRepository } from './infrastructure/prisma-post-target.repository';
import { PrismaPostMediaRepository } from './infrastructure/prisma-post-media.repository';
import { CreatePostUseCase } from './application/use-cases/create-post.use-case';
import { FindPostsByUserUseCase } from './application/use-cases/find-posts-by-user.use-case';
import { FindPostByIdUseCase } from './application/use-cases/find-post-by-id.use-case';
import { DeletePostUseCase } from './application/use-cases/delete-post.use-case';
import { UpdatePostUseCase } from './application/use-cases/update-post.use-case';
import { PublishPostUseCase } from './application/use-cases/publish-post.use-case';
import { PostsController } from './presentation/posts.controller';

@Module({
  imports: [AuthModule, IntegrationsModule, MediaModule],
  controllers: [PostsController],
  providers: [
    {
      provide: POST_REPOSITORY,
      useClass: PrismaPostRepository,
    },
    {
      provide: POST_TARGET_REPOSITORY,
      useClass: PrismaPostTargetRepository,
    },
    {
      provide: POST_MEDIA_REPOSITORY,
      useClass: PrismaPostMediaRepository,
    },
    CreatePostUseCase,
    FindPostsByUserUseCase,
    FindPostByIdUseCase,
    UpdatePostUseCase,
    DeletePostUseCase,
    PublishPostUseCase,
  ],
})
export class PostsModule {}
