import { validate } from 'class-validator';
import { CreatePostDto } from './create-post.dto';

describe('CreatePostDto', () => {
  async function errorsFor(partial: Partial<CreatePostDto>) {
    const dto = Object.assign(new CreatePostDto(), {
      content: 'Hello',
      ...partial,
    });
    return validate(dto);
  }

  it('accepts omitted scheduledFor', async () => {
    const errors = await errorsFor({});
    expect(errors).toHaveLength(0);
  });

  it('accepts a valid RFC 3339 scheduledFor', async () => {
    const errors = await errorsFor({ scheduledFor: '2026-07-16T12:00:00Z' });
    expect(errors).toHaveLength(0);
  });

  it('rejects explicit null scheduledFor', async () => {
    const errors = await errorsFor({
      scheduledFor: null as unknown as string,
    });
    expect(errors.some((e) => e.property === 'scheduledFor')).toBe(true);
  });

  it('rejects a date-only ISO string (broader than RFC 3339 date-time)', async () => {
    const errors = await errorsFor({ scheduledFor: '2026-07-16' });
    expect(errors.some((e) => e.property === 'scheduledFor')).toBe(true);
  });

  it('rejects an incomplete datetime missing timezone', async () => {
    const errors = await errorsFor({ scheduledFor: '2026-07-16T12:00:00' });
    expect(errors.some((e) => e.property === 'scheduledFor')).toBe(true);
  });
});
