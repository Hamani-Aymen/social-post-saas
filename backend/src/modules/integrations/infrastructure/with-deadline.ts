/**
 * Run an async operation bounded by AbortController + setTimeout.
 * Clears the timer in `finally` so successful calls do not leave dangling timers.
 */
export async function withDeadline<T>(
  remainingMs: number,
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  if (remainingMs <= 0) {
    controller.abort();
    return run(controller.signal);
  }
  const timer = setTimeout(() => controller.abort(), remainingMs);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof Error && error.name === 'AbortError') ||
    (typeof DOMException !== 'undefined' &&
      error instanceof DOMException &&
      error.name === 'AbortError')
  );
}
