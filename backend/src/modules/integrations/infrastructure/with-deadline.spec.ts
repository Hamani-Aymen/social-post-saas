import { isAbortError, withDeadline } from './with-deadline';

describe('withDeadline', () => {
  it('clears the timer after a successful call', async () => {
    const clearSpy = jest.spyOn(global, 'clearTimeout');
    const value = await withDeadline(5_000, async () => 42);
    expect(value).toBe(42);
    expect(clearSpy).toHaveBeenCalled();
    clearSpy.mockRestore();
  });

  it('aborts when the deadline elapses', async () => {
    await expect(
      withDeadline(
        10,
        (signal) =>
          new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () => {
              reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
            });
          }),
      ),
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('isAbortError detects AbortError name', () => {
    expect(isAbortError(Object.assign(new Error('x'), { name: 'AbortError' }))).toBe(true);
    expect(isAbortError(new Error('other'))).toBe(false);
  });
});
