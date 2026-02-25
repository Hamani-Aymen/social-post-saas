import { Module } from '@nestjs/common';
import { PostsController } from './presentation/posts.controller';
import { InMemoryPostRepository } from './infrastructure/in-memory-post.repository';
import { CreatePostUseCase } from './application/use-cases/create-post.use-case';

@Module({
  controllers: [PostsController],
  providers: [
    InMemoryPostRepository,
    {
      provide: CreatePostUseCase,
      useFactory: (repository: InMemoryPostRepository) =>
        new CreatePostUseCase(repository),
      inject: [InMemoryPostRepository]
    }
  ]
})
export class PostsModule {}

