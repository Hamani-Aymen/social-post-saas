import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePostDto {
  @ApiProperty({ maxLength: 280, example: 'New arrivals this week!' })
  @IsString()
  @MaxLength(280)
  content!: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description: 'ISO-8601 timestamp; when set, the post is created as SCHEDULED.',
  })
  @IsOptional()
  @IsISO8601()
  scheduledFor?: string;
}
