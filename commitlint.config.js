/**
 * commitlint.config.js
 *
 * Enforces: <JIRA-KEY> <type>(<scope>): <description>
 * Example:  SPS-18 feat(posts): add update endpoint
 *
 * Decision (2026-04-04): Using an INLINE plugin instead of
 * `commitlint-plugin-jira-rules` external package.
 * Reason: `commitlint-plugin-jira-rules` v1.6 is NOT compatible with
 * @commitlint/cli v20 — throws "Found rules without implementation".
 *
 * The .husky/commit-msg hook auto-prefixes the Jira key from the branch name,
 * so you rarely need to type it manually.
 */

const ALLOWED_TYPES = [
  "feat", // new feature
  "fix", // bug fix
  "docs", // documentation only
  "style", // formatting, no logic change
  "refactor", // neither feat nor fix
  "perf", // performance improvement
  "test", // adding or fixing tests
  "chore", // build process, tooling
  "ci", // CI/CD configuration
  "revert", // reverts a previous commit
  "build", // build system or external dependencies
];

/**
 * Full header pattern:
 *   Group 1: Jira key         e.g. SPS-18
 *   Group 2: type             e.g. feat
 *   Group 3: scope (optional) e.g. posts
 *   Group 4: subject          e.g. add update endpoint
 */
const HEADER_PATTERN = new RegExp(
  `^([A-Z]+-\\d+)\\s(${ALLOWED_TYPES.join("|")})(?:\\(([^)]*)\\))?!?:\\s(.+)$`,
);

module.exports = {
  /*
   * Custom parserPreset so commitlint correctly parses our header format.
   * Without this, the parser sees "SPS-18 feat" as the type → type-enum fails.
   */
  parserPreset: {
    parserOpts: {
      headerPattern: HEADER_PATTERN,
      headerCorrespondence: ["jiraKey", "type", "scope", "subject"],
      issuePrefixes: ["SPS-"],
    },
  },
  plugins: [
    {
      rules: {
        /**
         * Single source-of-truth rule: validates the complete header format.
         * Catches both missing Jira key AND wrong/missing type in one pass.
         *
         * Valid:   SPS-18 feat(posts): add update endpoint
         * Valid:   SPS-18 fix: correct null check
         * Invalid: bad commit no type
         * Invalid: SPS-18 badtype: description  (not in ALLOWED_TYPES)
         */
        "header-format": ({ header }) => {
          // Merge commits are handled by Git — skip them
          if ((header ?? "").startsWith("Merge")) return [true];

          const valid = HEADER_PATTERN.test(header ?? "");
          return [
            valid,
            `Commit message must follow the format:\n\n` +
              `  SPS-18 <type>(<optional-scope>): <description>\n\n` +
              `Allowed types: ${ALLOWED_TYPES.join(", ")}\n\n` +
              `Got: "${header}"\n\n` +
              `Tip: name your branch feature/SPS-XX-... and the hook auto-prefixes the Jira key.`,
          ];
        },
      },
    },
  ],
  rules: {
    // ── Single rule that validates the entire format ─────────────────────────
    "header-format": [2, "always"],

    // ── Header length ────────────────────────────────────────────────────────
    "header-max-length": [2, "always", 100],

    // ── Body line length ─────────────────────────────────────────────────────
    "body-max-line-length": [0],
  },
};
