import { ApiProperty } from '@nestjs/swagger';

const POST_STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHED'] as const;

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
}
