import { ApiProperty } from '@nestjs/swagger';
import { AuthUserDto } from './auth-user.dto';

/**
 * LoginResponseDto — response body for `POST /auth/login`.
 *
 * Documents the JWT + user payload for the generated OpenAPI client.
 */
export class LoginResponseDto {
  @ApiProperty({
    description: 'Signed JWT access token; send as `Authorization: Bearer <token>`.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({ type: AuthUserDto })
  user!: AuthUserDto;
}
