/**
 * Fails if .dependency-cruiser-known-violations.json contains any entries.
 * Policy: zero baselined architecture debt — fix violations, do not ignore them.
 */
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', '.dependency-cruiser-known-violations.json');

if (!fs.existsSync(filePath)) {
  console.error('❌ Missing .dependency-cruiser-known-violations.json');
  process.exit(1);
}

const violations = JSON.parse(fs.readFileSync(filePath, 'utf8'));

if (!Array.isArray(violations) || violations.length > 0) {
  console.error(
    `❌ Architecture baseline must be empty (0 known violations). Found: ${violations.length}`,
  );
  console.error('   Fix the violations; do not add them to the baseline.');
  process.exit(1);
}

console.log('✔ architecture baseline is empty (0 known violations)');
