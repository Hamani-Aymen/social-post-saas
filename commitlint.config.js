module.exports = {
  plugins: ['commitlint-plugin-jira-rules'],
  extends: ['@commitlint/config-conventional'],
  rules: {
    'jira-task-id-max-length': [0],
    'jira-task-id-min-length': [0],
    'jira-task-id-project-key': [2, 'always', 'SPS'],
    'jira-task-id-empty-object': [0],
    'jira-commit-message-pattern': [0],
    // Ensure the commit subject includes the ticket
    'subject-case': [0], 
    'header-max-length': [2, 'always', 100],
    'references-empty': [2, 'never'],
  },
  parserPreset: {
    parserOpts: {
      issuePrefixes: ['SPS-'],
    },
  },
};
