import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post as HttpPost,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CreatePostUseCase } from '../application/use-cases/create-post.use-case';
import { FindPostsByUserUseCase } from '../application/use-cases/find-posts-by-user.use-case';
import { FindPostByIdUseCase } from '../application/use-cases/find-post-by-id.use-case';
import { DeletePostUseCase } from '../application/use-cases/delete-post.use-case';
import { CreatePostDto } from './dto/create-post.dto';

@UseGuards(JwtAuthGuard)
@Controller({ path: 'posts', version: '1' })
export class PostsController {
  constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly findPostsUseCase: FindPostsByUserUseCase,
    private readonly findPostByIdUseCase: FindPostByIdUseCase,
    private readonly deletePostUseCase: DeletePostUseCase,
  ) {}

  @HttpPost()
  async create(@CurrentUser() user: any, @Body() dto: CreatePostDto) {
    const result = await this.createPostUseCase.execute({
      userId: user.id,
      content: dto.content,
      scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : undefined,
    });

    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return result.value;
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    const result = await this.findPostsUseCase.execute({ userId: user.id });
    if (!result.ok) throw new BadRequestException(result.error.message);
    return result.value;
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const result = await this.findPostByIdUseCase.execute({
      postId: id,
      userId: user.id,
    });

    if (!result.ok) {
      throw new NotFoundException(result.error.message);
    }
    return result.value;
  }

  @Delete(':id')
  async remove(@CurrentUser() user: any, @Param('id') id: string) {
    const result = await this.deletePostUseCase.execute({
      postId: id,
      userId: user.id,
    });

    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return { success: true };
  }
}
