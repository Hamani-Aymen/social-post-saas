import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * UpdatePostDto — input validation for PATCH /api/v1/posts/:id.
 *
 * All fields are optional (partial update). At least one field must be
 * provided — the use case enforces this rule, not the DTO, because "at
 * least one field" is a business rule, not an input shape rule.
 *
 * SOURCES:
 *   - class-validator decorators: https://github.com/typestack/class-validator#validation-decorators
 *   - NestJS validation pipes:    https://docs.nestjs.com/techniques/validation
 */
export class UpdatePostDto {
  @ApiPropertyOptional({ maxLength: 280, example: 'Updated caption' })
  @IsOptional()
  @IsString()
  @MaxLength(280)
  content?: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    nullable: true,
    description: 'ISO-8601 timestamp, or null to clear the schedule (reverts to DRAFT).',
  })
  @IsOptional()
  @IsISO8601()
  scheduledFor?: string | null;
}
