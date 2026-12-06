/**
 * Creates throwaway DB `social_post_test` on the same server as DATABASE_URL.
 * Does not modify `social_post` and does not print connection strings.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Client } = require('pg');

async function main() {
  const adminUrl = process.env.DATABASE_URL;
  if (!adminUrl) {
    throw new Error('DATABASE_URL required');
  }
  const maintenance = new URL(adminUrl);
  maintenance.pathname = '/postgres';

  const client = new Client({ connectionString: maintenance.toString() });
  await client.connect();
  const existing = await client.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    ['social_post_test'],
  );
  if ((existing.rowCount ?? 0) === 0) {
    await client.query('CREATE DATABASE social_post_test');
    console.log('created database social_post_test');
  } else {
    console.log('database social_post_test already exists');
  }
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
