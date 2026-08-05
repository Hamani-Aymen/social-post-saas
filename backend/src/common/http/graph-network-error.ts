function isAbortError(error: unknown): boolean {
  return (
    (error instanceof Error && error.name === 'AbortError') ||
    (typeof DOMException !== 'undefined' &&
      error instanceof DOMException &&
      error.name === 'AbortError')
  );
}

/**
 * Turn opaque undici/Node `TypeError: fetch failed` into a message that includes
 * `error.cause` (e.g. UND_ERR_CONNECT_TIMEOUT) for publish debugging.
 */
export function graphNetworkError(op: string, err: unknown): Error {
  const e = err as Error & { cause?: Error & { code?: string }; code?: string };
  const cause = e?.cause;
  const detail = cause
    ? `${cause.name ?? 'Error'}: ${cause.message}${cause.code ? ` [${cause.code}]` : ''}`
    : e instanceof Error
      ? e.message
      : String(err);
  return new Error(`Graph ${op} network failure: ${detail}`);
}

/** True when undici failed to open TCP to Graph within connectTimeout. */
export function isGraphConnectTimeout(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return false;
  }
  const e = err as { code?: string; cause?: { code?: string }; message?: string };
  if (e.code === 'UND_ERR_CONNECT_TIMEOUT') {
    return true;
  }
  if (e.cause?.code === 'UND_ERR_CONNECT_TIMEOUT') {
    return true;
  }
  return typeof e.message === 'string' && e.message.includes('UND_ERR_CONNECT_TIMEOUT');
}

/**
 * Rethrow AbortError unchanged (video `withDeadline` maps it to VIDEO_PROCESSING_TIMEOUT);
 * otherwise throw a cause-aware Graph network error.
 */
export function throwGraphFetchFailure(op: string, err: unknown): never {
  if (isAbortError(err)) {
    throw err;
  }
  throw graphNetworkError(op, err);
}
