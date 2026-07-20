import { ApiProperty } from '@nestjs/swagger';
import { PostResponseDto } from './post-response.dto';

/**
 * PaginationMetaDto — mirrors `common/types/pagination.types.ts` PaginationMeta
 * as an OpenAPI-annotated class so the generated client gets typed metadata.
 */
export class PaginationMetaDto {
  @ApiProperty({ description: 'Total records matching the query.', example: 42 })
  total!: number;

  @ApiProperty({ description: '1-indexed page returned.', example: 1 })
  page!: number;

  @ApiProperty({ description: 'Items per page applied.', example: 20 })
  limit!: number;

  @ApiProperty({ description: 'Math.ceil(total / limit).', example: 3 })
  totalPages!: number;
}

/**
 * PaginatedPostsResponseDto — response body for `GET /posts`.
 */
export class PaginatedPostsResponseDto {
  @ApiProperty({ type: [PostResponseDto] })
  posts!: PostResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
