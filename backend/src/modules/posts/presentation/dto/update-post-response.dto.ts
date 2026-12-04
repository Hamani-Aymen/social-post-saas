import { ApiProperty } from '@nestjs/swagger';

const POST_STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHED'] as const;

/**
 * UpdatePostResponseDto — response body for `PATCH /posts/:id`.
 */
export class UpdatePostResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ maxLength: 280 })
  content!: string;

  @ApiProperty({ enum: POST_STATUSES, example: 'DRAFT' })
  status!: (typeof POST_STATUSES)[number];

  @ApiProperty({
    type: String,
    format: 'date-time',
    nullable: true,
    example: null,
  })
  scheduledFor!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: string;
}
