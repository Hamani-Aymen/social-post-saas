import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const POST_STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHED'] as const;

export class PostMediaResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'PHOTO' })
  type!: string;

  @ApiProperty({ example: 'uploads/abc.jpg' })
  path!: string;

  @ApiProperty({ example: '/uploads/abc.jpg' })
  url!: string;

  @ApiProperty()
  sortOrder!: number;
}

export class PostTargetResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'facebook' })
  platform!: string;

  @ApiProperty({ enum: ['PENDING', 'PUBLISHING', 'PUBLISHED', 'FAILED'] })
  status!: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  pageId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  platformPostId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  errorMessage!: string | null;
}

/**
 * PostResponseDto — canonical read shape of a post.
 *
 * Returned by `GET /posts/:id` and inside the paginated `GET /posts` list.
 */
export class PostResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ maxLength: 280, example: 'New arrivals this week!' })
  content!: string;

  @ApiProperty({ enum: POST_STATUSES, example: 'DRAFT' })
  status!: (typeof POST_STATUSES)[number];

  @ApiProperty({
    type: String,
    format: 'date-time',
    nullable: true,
    description: 'When the post is scheduled to publish; null for drafts.',
    example: null,
  })
  scheduledFor!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: [PostMediaResponseDto], required: false })
  media?: PostMediaResponseDto[];

  @ApiProperty({ type: [PostTargetResponseDto], required: false })
  targets?: PostTargetResponseDto[];
}
