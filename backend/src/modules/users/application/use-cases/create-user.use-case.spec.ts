import { CreateUserUseCase } from './create-user.use-case';
import { UserRepository } from '../../domain/repositories/user.repository';
import { User } from '../../domain/entities/user.entity';

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let mockRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
    };
    useCase = new CreateUserUseCase(mockRepository);
  });

  it('should successfully create a user', async () => {
    // Arrange
    const input = { email: 'test@example.com', password: 'password123' };
    mockRepository.findByEmail.mockResolvedValueOnce(null);

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      // Type guard
      expect(result.value.email).toBe(input.email);
      expect(result.value.id).toBeDefined();
      expect(mockRepository.save).toHaveBeenCalledTimes(1);

      // Verify the saved entity has a hashed password
      const savedUser = mockRepository.save.mock.calls[0][0] as User;
      expect(savedUser.passwordHash).not.toBe(input.password);
    }
  });

  it('should fail if email already exists', async () => {
    // Arrange
    const input = { email: 'test@example.com', password: 'password123' };
    const existingUser = new User('1', input.email, 'hash', new Date());
    mockRepository.findByEmail.mockResolvedValueOnce(existingUser);

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      // Type guard
      expect(result.error.message).toBe('A user with this email already exists');
      expect(mockRepository.save).not.toHaveBeenCalled();
    }
  });
});
