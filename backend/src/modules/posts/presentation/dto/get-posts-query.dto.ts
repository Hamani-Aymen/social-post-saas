import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

/**
 * Query parameters DTO for `GET /api/v1/posts`.
 *
 * DESIGN NOTES:
 *
 * 1. Non-optional properties with class defaults (not `?: number`).
 *    With `ValidationPipe({ transform: true })` and `@Type(() => Number)`, class-transformer
 *    coerces the query string "1" → 1. When the client omits a param entirely,
 *    class-transformer leaves the property at the class default value.
 *    Using `?: number` instead would mean the use case receives `undefined` and needs
 *    its own fallback — a second source of truth for the default. Non-optional + class
 *    default = single, clearly visible source of truth. (NestJS docs ↓ §Transformation)
 *
 * 2. `@IsOptional()` still present so the validator skips the field when absent
 *    (rather than rejecting as "required"). When the field IS present, all the
 *    other decorators (`@IsInt`, `@Min`, `@Max`) still run.
 *
 * 3. Max limit is 100. Arbitrary but conventional for REST APIs — small enough to bound
 *    response payload and DB load, large enough to be useful.
 *
 * SOURCES:
 *   - NestJS Validation & Transformation: https://docs.nestjs.com/techniques/validation
 *   - class-validator decorators:         https://github.com/typestack/class-validator#readme
 *   - class-transformer @Type:            https://github.com/typestack/class-transformer#readme
 */
export class GetPostsQueryDto {
  /**
   * Page number (1-indexed).
   * Minimum: 1.  Default: 1.
   */
  @ApiPropertyOptional({ minimum: 1, default: 1, description: '1-indexed page number.' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  /**
   * Number of posts per page.
   * Minimum: 1.  Maximum: 100.  Default: 20.
   */
  @ApiPropertyOptional({
    minimum: 1,
    maximum: 100,
    default: 20,
    description: 'Items per page (max 100).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
