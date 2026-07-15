import { ApiProperty } from '@nestjs/swagger';

/**
 * UserResponseDto
 *
 * WHY a separate output DTO?
 * - The domain `User` entity contains `passwordHash`.
 * - If we return the entity directly from the controller, we risk leaking it.
 * - This DTO defines exactly what the client is allowed to see.
 */
export class UserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'email', example: 'seller@example.com' })
  email!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;
}
