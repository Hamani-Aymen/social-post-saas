import {
  graphNetworkError,
  isGraphConnectTimeout,
  throwGraphFetchFailure,
} from './graph-network-error';

describe('graphNetworkError', () => {
  it('includes cause code when undici attaches error.cause', () => {
    const cause = Object.assign(new Error('Connect Timeout Error'), {
      name: 'ConnectTimeoutError',
      code: 'UND_ERR_CONNECT_TIMEOUT',
    });
    const err = Object.assign(new Error('fetch failed'), { cause });

    expect(graphNetworkError('POST form', err).message).toBe(
      'Graph POST form network failure: ConnectTimeoutError: Connect Timeout Error [UND_ERR_CONNECT_TIMEOUT]',
    );
  });

  it('falls back to top-level message when cause is missing', () => {
    expect(graphNetworkError('GET', new Error('fetch failed')).message).toBe(
      'Graph GET network failure: fetch failed',
    );
  });

  it('formats non-Error cause with String(cause)', () => {
    const err = Object.assign(new Error('fetch failed'), { cause: 'ECONNRESET' });
    expect(graphNetworkError('POST form', err).message).toBe(
      'Graph POST form network failure: ECONNRESET',
    );
  });

  it('isGraphConnectTimeout detects undici cause code', () => {
    const cause = Object.assign(new Error('Connect Timeout Error'), {
      code: 'UND_ERR_CONNECT_TIMEOUT',
    });
    expect(isGraphConnectTimeout(Object.assign(new Error('fetch failed'), { cause }))).toBe(true);
    expect(isGraphConnectTimeout(new Error('other'))).toBe(false);
  });

  it('throwGraphFetchFailure rethrows AbortError unchanged', () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    expect(() => throwGraphFetchFailure('POST form', abort)).toThrow(abort);
  });

  it('throwGraphFetchFailure wraps non-abort fetch failures', () => {
    expect(() => throwGraphFetchFailure('GET', new Error('fetch failed'))).toThrow(
      /Graph GET network failure: fetch failed/,
    );
  });
});
