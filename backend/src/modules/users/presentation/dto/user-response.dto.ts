/**
 * UserResponseDto
 *
 * WHY a separate output DTO?
 * - The domain `User` entity contains `passwordHash`.
 * - If we return the entity directly from the controller, we risk leaking it.
 * - This DTO defines exactly what the client is allowed to see.
 */
export class UserResponseDto {
  id!: string;
  email!: string;
  createdAt!: Date;
}
