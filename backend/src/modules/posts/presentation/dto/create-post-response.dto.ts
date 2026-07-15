import { ApiProperty } from '@nestjs/swagger';

const POST_STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHED'] as const;

/**
 * CreatePostResponseDto — response body for `POST /posts`.
 *
 * NOTE: intentionally does not echo `content`. Clients that need the full post
 * should read it from the list (`GET /posts`) or `GET /posts/:id`.
 */
export class CreatePostResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: POST_STATUSES, example: 'DRAFT' })
  status!: (typeof POST_STATUSES)[number];

  @ApiProperty({
    type: String,
    format: 'date-time',
    nullable: true,
    example: null,
  })
  scheduledFor!: string | null;
}
