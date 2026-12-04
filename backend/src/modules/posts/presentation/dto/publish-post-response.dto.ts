import { ApiProperty } from '@nestjs/swagger';

/**
 * PublishPostResponseDto — response body for `POST /posts/:id/publish`.
 */
export class PublishPostTargetDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'facebook' })
  platform!: string;

  @ApiProperty({ example: 'PUBLISHED' })
  status!: string;

  @ApiProperty({ format: 'uuid', nullable: true })
  pageId!: string | null;

  @ApiProperty({ nullable: true, example: 'fb_123' })
  platformPostId!: string | null;

  @ApiProperty({ nullable: true })
  errorMessage!: string | null;
}

export class PublishPostResponseDto {
  @ApiProperty({ format: 'uuid' })
  postId!: string;

  @ApiProperty({ example: 'PUBLISHED' })
  status!: string;

  @ApiProperty({ type: PublishPostTargetDto })
  target!: PublishPostTargetDto;
}
