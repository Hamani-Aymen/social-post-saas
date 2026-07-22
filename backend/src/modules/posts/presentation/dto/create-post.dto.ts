import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

/** RFC 3339 date-time (with timezone), e.g. `2026-07-16T12:00:00Z`. */
const RFC3339_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export class CreatePostDto {
  @ApiProperty({ maxLength: 280, example: 'New arrivals this week!' })
  @IsString()
  @MaxLength(280)
  content!: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description:
      'RFC 3339 date-time with timezone (e.g. 2026-07-16T12:00:00Z). When set, the post is created as SCHEDULED. Explicit null is rejected. Date-only or timezone-less ISO strings are rejected.',
    example: '2026-07-16T12:00:00Z',
  })
  @ValidateIf((_, value) => value !== undefined)
  @Matches(RFC3339_DATE_TIME, {
    message: 'scheduledFor must be an RFC 3339 date-time string with timezone',
  })
  scheduledFor?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Relative upload paths from POST /media (e.g. uploads/uuid.jpg)',
    example: ['uploads/abc.jpg'],
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @IsString({ each: true })
  mediaPaths?: string[];
}
