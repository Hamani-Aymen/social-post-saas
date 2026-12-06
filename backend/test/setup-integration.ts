import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

// Prefer explicit DATABASE_URL_TEST. If unset, derive throwaway social_post_test
// from DATABASE_URL so local runs never target the primary social_post DB by accident.
if (!process.env.DATABASE_URL_TEST && process.env.DATABASE_URL) {
  const derived = new URL(process.env.DATABASE_URL);
  derived.pathname = '/social_post_test';
  process.env.DATABASE_URL_TEST = derived.toString();
}
