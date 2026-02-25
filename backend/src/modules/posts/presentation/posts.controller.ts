import { Body, Controller, Post as HttpPost } from '@nestjs/common';
import { CreatePostUseCase } from '../application/use-cases/create-post.use-case';
import { CreatePostDto } from './dto/create-post.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly createPostUseCase: CreatePostUseCase) {}

  @HttpPost()
  async create(@Body() body: CreatePostDto) {
    const scheduledFor = body.scheduledFor
      ? new Date(body.scheduledFor)
      : undefined;

    const result = await this.createPostUseCase.execute({
      content: body.content,
      scheduledFor
    });

    if (!result.ok) {
      throw result.error;
    }

    return result.value;
  }
}

