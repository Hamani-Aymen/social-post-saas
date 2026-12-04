import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post as HttpPost,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CreatePostUseCase } from '../application/use-cases/create-post.use-case';
import { FindPostsByUserUseCase } from '../application/use-cases/find-posts-by-user.use-case';
import { FindPostByIdUseCase } from '../application/use-cases/find-post-by-id.use-case';
import { DeletePostUseCase } from '../application/use-cases/delete-post.use-case';
import { UpdatePostUseCase } from '../application/use-cases/update-post.use-case';
import { PublishPostUseCase } from '../application/use-cases/publish-post.use-case';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { GetPostsQueryDto } from './dto/get-posts-query.dto';
import { PublishPostDto } from './dto/publish-post.dto';
import { PublishPostResponseDto } from './dto/publish-post-response.dto';
import { CreatePostResponseDto } from './dto/create-post-response.dto';
import { PostResponseDto } from './dto/post-response.dto';
import { UpdatePostResponseDto } from './dto/update-post-response.dto';
import { PaginatedPostsResponseDto } from './dto/paginated-posts-response.dto';
import { DeletePostResponseDto } from './dto/delete-post-response.dto';

@ApiTags('posts')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
@UseGuards(JwtAuthGuard)
@Controller({ path: 'posts', version: '1' })
export class PostsController {
  constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly findPostsUseCase: FindPostsByUserUseCase,
    private readonly findPostByIdUseCase: FindPostByIdUseCase,
    private readonly updatePostUseCase: UpdatePostUseCase,
    private readonly deletePostUseCase: DeletePostUseCase,
    private readonly publishPostUseCase: PublishPostUseCase,
  ) {}

  @HttpPost()
  @ApiOperation({ summary: 'Create a post (DRAFT, or SCHEDULED if scheduledFor is set)' })
  @ApiCreatedResponse({ type: CreatePostResponseDto })
  @ApiBadRequestResponse({ description: 'Validation or domain error creating the post.' })
  async create(@CurrentUser() user: { id: string }, @Body() dto: CreatePostDto) {
    const result = await this.createPostUseCase.execute({
      userId: user.id,
      content: dto.content,
      scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : undefined,
      mediaPaths: dto.mediaPaths,
    });

    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return result.value;
  }

  @Get()
  @ApiOperation({ summary: "List the current user's posts (paginated)" })
  @ApiOkResponse({ type: PaginatedPostsResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid query or domain error listing posts.' })
  async findAll(@CurrentUser() user: { id: string }, @Query() query: GetPostsQueryDto) {
    const result = await this.findPostsUseCase.execute({
      userId: user.id,
      page: query.page,
      limit: query.limit,
    });

    if (!result.ok) throw new BadRequestException(result.error.message);
    return result.value;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single post by id (includes media and targets)' })
  @ApiOkResponse({ type: PostResponseDto })
  @ApiNotFoundResponse({ description: 'Post not found or not owned by the user.' })
  async findOne(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    const result = await this.findPostByIdUseCase.execute({
      postId: id,
      userId: user.id,
    });

    if (!result.ok) {
      throw new NotFoundException(result.error.message);
    }
    return result.value;
  }

  @HttpPost(':id/publish')
  @ApiOperation({ summary: 'Publish a post to a connected Facebook Page (sync)' })
  @ApiOkResponse({ type: PublishPostResponseDto })
  @ApiBadRequestResponse({ description: 'Publish failed or invalid pageId.' })
  @ApiNotFoundResponse({ description: 'Post or Page not found.' })
  async publish(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: PublishPostDto,
  ) {
    const result = await this.publishPostUseCase.execute({
      userId: user.id,
      postId: id,
      pageId: dto.pageId,
    });

    if (!result.ok) {
      if (result.error.message.includes('not found')) {
        throw new NotFoundException(result.error.message);
      }
      const code =
        'code' in result.error && typeof (result.error as { code?: unknown }).code === 'string'
          ? (result.error as { code: string }).code
          : undefined;
      if (code) {
        throw new BadRequestException({
          message: result.error.message,
          code,
        });
      }
      throw new BadRequestException(result.error.message);
    }
    return result.value;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a post (content and/or schedule)' })
  @ApiOkResponse({ type: UpdatePostResponseDto })
  @ApiNotFoundResponse({ description: 'Post not found.' })
  @ApiBadRequestResponse({ description: 'Validation or domain error updating the post.' })
  async update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
  ) {
    const result = await this.updatePostUseCase.execute({
      postId: id,
      userId: user.id,
      content: dto.content,
      scheduledFor:
        dto.scheduledFor !== undefined
          ? dto.scheduledFor
            ? new Date(dto.scheduledFor)
            : null
          : undefined,
    });

    if (!result.ok) {
      if (result.error.message === 'Post not found') {
        throw new NotFoundException(result.error.message);
      }
      throw new BadRequestException(result.error.message);
    }
    return result.value;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a post' })
  @ApiOkResponse({ type: DeletePostResponseDto })
  @ApiBadRequestResponse({ description: 'Domain error deleting the post.' })
  async remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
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
