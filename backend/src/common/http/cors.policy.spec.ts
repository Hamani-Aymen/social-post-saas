import { shouldEnableCors } from './cors.policy';

describe('shouldEnableCors', () => {
  it('returns false when APP_ENV is production', () => {
    expect(shouldEnableCors('production')).toBe(false);
  });

  it('returns true when APP_ENV is development', () => {
    expect(shouldEnableCors('development')).toBe(true);
  });

  it('returns true when APP_ENV is unset (non-production)', () => {
    expect(shouldEnableCors(undefined)).toBe(true);
  });

  it('returns true for staging and other non-production values', () => {
    expect(shouldEnableCors('staging')).toBe(true);
    expect(shouldEnableCors('test')).toBe(true);
  });
});
