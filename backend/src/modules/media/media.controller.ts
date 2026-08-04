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
import {
  MediaStorageService,
  PHOTO_MAX_BYTES,
  UploadedFileLike,
  VIDEO_MAX_BYTES,
  detectImageFormat,
  detectVideoFormat,
} from './media-storage.service';

class MediaUploadResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'uploads/abc.jpg' })
  path!: string;

  @ApiProperty({ example: '/uploads/abc.jpg' })
  url!: string;
}

const PHOTO_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIDEO_MIME = new Set(['video/mp4', 'video/quicktime', 'video/x-m4v']);

@ApiTags('media')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
@UseGuards(JwtAuthGuard)
@Controller({ path: 'media', version: '1' })
export class MediaController {
  constructor(private readonly mediaStorage: MediaStorageService) {}

  @HttpPost()
  @ApiOperation({ summary: 'Upload a photo (≤5 MiB) or video (≤25 MiB MP4/MOV) for a post' })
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
      limits: { fileSize: VIDEO_MAX_BYTES },
    }),
  )
  async upload(@UploadedFile() file: UploadedFileLike): Promise<MediaUploadResponseDto> {
    if (!file) {
      throw new BadRequestException('file is required');
    }

    const looksVideo =
      (file.mimetype && VIDEO_MIME.has(file.mimetype)) || detectVideoFormat(file.buffer) != null;
    const looksPhoto =
      (file.mimetype && PHOTO_MIME.has(file.mimetype)) || detectImageFormat(file.buffer) != null;

    if (looksVideo && !looksPhoto) {
      if (file.size > VIDEO_MAX_BYTES) {
        throw new BadRequestException(`Video exceeds ${VIDEO_MAX_BYTES} bytes`);
      }
      return this.mediaStorage.saveVideo(file);
    }

    if (looksPhoto) {
      if (file.size > PHOTO_MAX_BYTES) {
        throw new BadRequestException(`Photo exceeds ${PHOTO_MAX_BYTES} bytes`);
      }
      return this.mediaStorage.savePhoto(file);
    }

    throw new BadRequestException(
      'Unsupported file: use JPEG/PNG/WebP photos (≤5 MiB) or MP4/MOV video (≤25 MiB)',
    );
  }
}
