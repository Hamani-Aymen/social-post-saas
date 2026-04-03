/**
 * User – domain entity.
 *
 * This is a PLAIN CLASS, not a Prisma model or a NestJS decorator-laden class.
 *
 * WHY keep the domain entity separate from the Prisma model?
 * - The domain entity belongs to your business logic layer.
 *   It doesn't care HOW data is stored — SQL, MongoDB, in-memory.
 * - The Prisma model is a DB record. If you switch databases tomorrow,
 *   this class doesn't change.
 * - This is the core of Clean Architecture / Hexagonal Architecture:
 *   your domain is independent of infrastructure details.
 *
 * Source:
 * - Clean Architecture (Robert C. Martin), Chapter 17 – Boundaries
 * - https://khalilstemmler.com/articles/domain-driven-design-intro/
 */
export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly createdAt: Date,
  ) {}
}
