import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

/**
 * CreateUserDto
 *
 * WHY use DTOs and decorators?
 * - Validation happens AT THE BOUNDARY (HTTP layer).
 * - Before the controller even runs, NestJS's ValidationPipe checks this.
 * - If invalid, it returns 400 Bad Request automatically. No manual `if (!email)` needed.
 * - It defines the exact expected JSON payload from the client.
 *
 * Source:
 * - https://docs.nestjs.com/techniques/validation
 */
export class CreateUserDto {
  @ApiProperty({ format: 'email', example: 'seller@example.com' })
  @IsEmail({}, { message: 'A valid email is required' })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ minLength: 8, example: 'Password123!' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @IsNotEmpty()
  password!: string;
}
