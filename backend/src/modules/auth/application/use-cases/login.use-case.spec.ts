import { JwtService } from '@nestjs/jwt';
import { LoginUseCase } from './login.use-case';
import { UserRepository } from '../../../users/domain/repositories/user.repository';
import { User } from '../../../users/domain/entities/user.entity';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let mockRepository: jest.Mocked<UserRepository>;
  let mockJwtService: jest.Mocked<Partial<JwtService>>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
    };
    mockJwtService = {
      signAsync: jest.fn(),
    };
    useCase = new LoginUseCase(mockRepository, mockJwtService as any);
  });

  it('should return a JWT token on valid credentials', async () => {
    // Arrange
    const input = { email: 'test@example.com', password: 'password123' };
    const user = new User('1', input.email, 'hashed_password', new Date());

    mockRepository.findByEmail.mockResolvedValueOnce(user);
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);
    (mockJwtService.signAsync as jest.Mock).mockResolvedValueOnce('mock_jwt_token');

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.accessToken).toBe('mock_jwt_token');
      expect(result.value.user.email).toBe(input.email);
    }
  });

  it('should fail on invalid email', async () => {
    // Arrange
    const input = { email: 'wrong@example.com', password: 'password123' };
    mockRepository.findByEmail.mockResolvedValueOnce(null);

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Invalid credentials');
    }
  });

  it('should fail on invalid password', async () => {
    // Arrange
    const input = { email: 'test@example.com', password: 'wrongpassword' };
    const user = new User('1', input.email, 'hashed_password', new Date());

    mockRepository.findByEmail.mockResolvedValueOnce(user);
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe('Invalid credentials');
    }
  });
});
