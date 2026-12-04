import { ApiProperty } from '@nestjs/swagger';

/**
 * DeletePostResponseDto — response body for `DELETE /posts/:id`.
 */
export class DeletePostResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}
