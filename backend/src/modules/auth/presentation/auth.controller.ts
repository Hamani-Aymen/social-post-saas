import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RegisterUseCase } from '../application/use-cases/register.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CurrentUser } from 'common/decorators/current-user.decorator';
import { UserResponseDto } from '../../users/presentation/dto/user-response.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { AuthUserDto } from './dto/auth-user.dto';

/**
 * AuthController
 *
 * WHY /api/v1/auth/register and /login?
 * - Placing registration under auth instead of users clarifies intent:
 *   hitting this endpoint deals with creating credentials, not just a row.
 *
 * Notice the `/me` endpoint:
 * It uses `@UseGuards(JwtAuthGuard)` to protect the route, and
 * `@CurrentUser()` to easily access the token payload.
 */
@ApiTags('auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register a new account',
    description:
      'Creates an account and returns the user DTO. Does NOT return a JWT — clients obtain a session by calling POST /auth/login afterwards.',
  })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ description: 'Validation failed or email already in use.' })
  async register(@Body() dto: RegisterDto): Promise<UserResponseDto> {
    const result = await this.registerUseCase.execute({
      email: dto.email,
      password: dto.password,
    });

    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }

    return result.value;
  }

  @HttpCode(HttpStatus.OK) // NestJS normally returns 201 for POST, but login should be 200.
  @Post('login')
  @ApiOperation({ summary: 'Log in and receive a JWT access token' })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid credentials.' })
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    const result = await this.loginUseCase.execute(dto);

    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }

    return result.value;
  }

  /**
   * Protected route to verify JWT works.
   */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the currently authenticated user' })
  @ApiOkResponse({ type: AuthUserDto })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
  getProfile(@CurrentUser() user: AuthUserDto): AuthUserDto {
    return user;
  }
}
