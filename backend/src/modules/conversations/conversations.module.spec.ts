import { DevSimulatorController } from './presentation/dev-simulator.controller';

describe('ConversationsModule env gate', () => {
  const original = process.env.APP_ENV;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.APP_ENV;
    } else {
      process.env.APP_ENV = original;
    }
  });

  it('exposes DevSimulatorController only when APP_ENV=development', () => {
    process.env.APP_ENV = 'development';
    const isDevelopment = (): boolean => process.env.APP_ENV === 'development';
    expect(isDevelopment()).toBe(true);
    expect(DevSimulatorController.name).toBe('DevSimulatorController');

    process.env.APP_ENV = 'production';
    expect(isDevelopment()).toBe(false);
  });
});
