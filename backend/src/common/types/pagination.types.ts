/**
 * Shared pagination primitives used across all list endpoints in this API.
 *
 * DESIGN DECISION — why this lives in `common/types/` and not inside the use case:
 *
 *   In Clean Architecture / DDD (Evans, Martin), domain and application types own
 *   business-logic semantics. Pagination shape is a *shared kernel* concern — it is
 *   infrastructure-level metadata about how a result set is sliced and delivered.
 *   Keeping it here means every future paginated module (social-accounts, scheduling, etc.)
 *   references the same contract without duplication.
 *
 *   A generic `PaginatedResponse<T>` wrapper was considered but deliberately deferred to
 *   Phase 3, when multiple modules need it and the abstraction pays for itself. For Phase 2
 *   the use-case output type simply embeds `PaginationMeta` directly — explicit and readable.
 *
 * SOURCES:
 *   - Evans, E. (2003). Domain-Driven Design. Chapter 4 — Isolating the Domain (Shared Kernel).
 *   - Martin, R. C. (2017). Clean Architecture. Chapter 22 — The Clean Architecture.
 *   - NestJS Docs — Query Parameters & Validation: https://docs.nestjs.com/pipes#class-validator
 */

/**
 * Caller-supplied pagination parameters.
 * Validated and defaulted at the presentation layer (GetPostsQueryDto).
 */
export interface PaginationParams {
  /** 1-indexed page number. */
  page: number;
  /** Number of items per page. Capped at 100 by the DTO validator. */
  limit: number;
}

/**
 * Metadata returned alongside every paginated list response.
 * Consumers use this to render page controls and detect the end of data.
 */
export interface PaginationMeta {
  /** Total number of records matching the query (before slicing). */
  total: number;
  /** The page that was returned (mirrors the request). */
  page: number;
  /** The limit that was applied (mirrors the request). */
  limit: number;
  /**
   * Math.ceil(total / limit).
   * When total = 0 this is 0 — there are zero pages of content.
   */
  totalPages: number;
}
