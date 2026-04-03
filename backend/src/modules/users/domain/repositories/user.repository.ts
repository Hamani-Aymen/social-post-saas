import { User } from '../entities/user.entity';

/**
 * UserRepository – the domain's port (interface) for user persistence.
 *
 * WHY an interface instead of using PrismaService directly?
 * - The domain layer must NOT depend on infrastructure (Prisma, PostgreSQL).
 * - By depending on this interface, use-cases are testable in isolation:
 *   we swap in an in-memory stub during tests — no DB needed.
 * - This is the "Dependency Inversion Principle" (the D in SOLID).
 *
 * Source:
 * - https://khalilstemmler.com/articles/domain-driven-design-intro/
 * - Clean Architecture, Chapter 22 – The Clean Architecture
 */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<void>;
}

export const USER_REPOSITORY = Symbol('UserRepository');
