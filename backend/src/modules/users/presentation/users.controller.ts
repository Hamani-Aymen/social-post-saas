import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindUserByIdUseCase } from '../application/use-cases/find-user-by-id.use-case';
import { UserResponseDto } from './dto/user-response.dto';

/**
 * UsersController
 *
 * WHY does it only have a GET endpoint, and no POST (create user)?
 * - Because creating a user is an 'Auth' concern (registration).
 * - We'll put `POST /register` in the AuthController, which CALLS the
 *   CreateUserUseCase from this module.
 * - This shows how modules can interact: Auth orchestrates registration,
 *   but Users owns the domain model.
 */
@ApiTags('users')
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(private readonly findUserById: FindUserByIdUseCase) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by id' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async getUser(@Param('id') id: string): Promise<UserResponseDto> {
    const result = await this.findUserById.execute({ id });

    if (!result.ok) {
      throw new NotFoundException(result.error.message);
    }

    return {
      id: result.value.id,
      email: result.value.email,
      createdAt: result.value.createdAt,
    };
  }
}
