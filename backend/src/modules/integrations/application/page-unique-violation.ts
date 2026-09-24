import { Prisma } from '@prisma/client';

/** Composite unique on Page — migration `Page_userId_platformPageId_key`. */
export const PAGE_USER_PLATFORM_UNIQUE_INDEX = 'Page_userId_platformPageId_key';

export type PageUniqueViolationKind = 'expected' | 'unrelated' | 'ambiguous';

export function isPrismaP2002(error: unknown): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

/**
 * Classify P2002 `meta.target` for Page save races.
 * Returns kind only — never means “safe to ok()”; reload proves expected races.
 */
export function classifyPageUniqueViolation(
  error: Prisma.PrismaClientKnownRequestError,
): PageUniqueViolationKind {
  const raw = error.meta?.target;
  if (raw == null) {
    return 'ambiguous';
  }

  const entries = normalizeTargetEntries(raw);
  if (entries.length === 0) {
    return 'ambiguous';
  }

  const expected = entries.some(
    (e) =>
      e === 'userId' ||
      e === 'platformPageId' ||
      e === PAGE_USER_PLATFORM_UNIQUE_INDEX ||
      e.includes('userId_platformPageId'),
  );
  if (expected) {
    return 'expected';
  }

  return 'unrelated';
}

function normalizeTargetEntries(raw: unknown): string[] {
  if (typeof raw === 'string') {
    const t = raw.trim();
    return t.length > 0 ? [t] : [];
  }
  if (Array.isArray(raw)) {
    return raw
      .filter((x): x is string => typeof x === 'string')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }
  return [];
}
