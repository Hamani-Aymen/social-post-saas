import { ApiProperty } from '@nestjs/swagger';

/**
 * AuthUserDto — the public shape of an authenticated user.
 *
 * Used both inside the login response and as the `GET /auth/me` payload.
 * Deliberately excludes `passwordHash` and any sensitive fields.
 */
export class AuthUserDto {
  @ApiProperty({ format: 'uuid', example: '3f8a1c2e-1234-4a5b-9c0d-abcdef012345' })
  id!: string;

  @ApiProperty({ format: 'email', example: 'seller@example.com' })
  email!: string;
}
