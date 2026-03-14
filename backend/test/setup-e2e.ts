// This script loads the test environment variables BEFORE the E2E tests run.
// It ensures that we don't rely on fallbacks and that the app bootstraps with
// valid config during tests.

import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env.test') });
