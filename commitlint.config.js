module.exports = {
  extends: ["@commitlint/config-conventional"],
  parserPreset: {
    parserOpts: {
      headerPattern: /^[A-Z]+-\d+ (\w+)(?:\((.*)\))?!?: (.*)$/,
      headerCorrespondence: ["type", "scope", "subject"],
    },
  },
  plugins: [
    {
      rules: {
        "jira-key-present": ({ header }) => {
          const jiraKeyRegex = /^[A-Z]+-\d+ /;
          return [
            jiraKeyRegex.test(header),
            "Commit message must start with a Jira issue key (e.g., SP-24 )",
          ];
        },
      },
    },
  ],
  rules: {
    "jira-key-present": [2, "always"],
    "type-empty": [2, "never"],
    "subject-empty": [2, "never"],
    "type-case": [2, "always", "lower-case"],
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "docs",
        "style",
        "refactor",
        "perf",
        "test",
        "build",
        "ci",
        "chore",
        "revert",
      ],
    ],
  },
};
