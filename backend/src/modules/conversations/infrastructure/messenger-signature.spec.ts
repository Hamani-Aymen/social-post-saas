import { signMessengerBody, verifyMessengerSignature } from './messenger-signature';

describe('messenger signature', () => {
  const secret = 'test-app-secret';
  const body = Buffer.from('{"object":"page"}', 'utf8');

  it('accepts a valid X-Hub-Signature-256', () => {
    const header = signMessengerBody(body, secret);
    expect(verifyMessengerSignature(body, header, secret)).toBe(true);
  });

  it('rejects a bad signature', () => {
    expect(verifyMessengerSignature(body, 'sha256=deadbeef', secret)).toBe(false);
  });

  it('rejects missing or malformed headers', () => {
    expect(verifyMessengerSignature(body, undefined, secret)).toBe(false);
    expect(verifyMessengerSignature(body, 'md5=abc', secret)).toBe(false);
  });
});
