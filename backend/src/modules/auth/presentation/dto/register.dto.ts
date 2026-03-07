import { CreateUserDto } from '../../../users/presentation/dto/create-user.dto';

// For now, registration requires the exact same shape as CreateUserDto.
// We export an alias to keep the Auth Controller semantic.
export class RegisterDto extends CreateUserDto {}
