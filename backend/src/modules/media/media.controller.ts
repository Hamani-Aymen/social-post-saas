import {
  BadRequestException,
  Controller,
  Post as HttpPost,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MediaStorageService, UploadedFileLike } from './media-storage.service';

class MediaUploadResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'uploads/abc.jpg' })
  path!: string;

  @ApiProperty({ example: '/uploads/abc.jpg' })
  url!: string;
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

@ApiTags('media')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
@UseGuards(JwtAuthGuard)
@Controller({ path: 'media', version: '1' })
export class MediaController {
  constructor(private readonly mediaStorage: MediaStorageService) {}

  @HttpPost()
  @ApiOperation({ summary: 'Upload a photo for a post' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({ type: MediaUploadResponseDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_BYTES },
    }),
  )
  async upload(@UploadedFile() file: UploadedFileLike): Promise<MediaUploadResponseDto> {
    if (!file) {
      throw new BadRequestException('file is required');
    }
    // MIME is a hint only; savePhoto detects format from magic bytes.
    if (file.mimetype && !ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException('Only JPEG, PNG, or WebP photos are allowed');
    }
    return this.mediaStorage.savePhoto(file);
  }
}
