/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-domain-to-outer',
      severity: 'error',
      comment:
        'Domain layer must not import infrastructure, presentation, NestJS, or Prisma',
      from: { path: '^src/modules/[^/]+/domain/' },
      to: {
        path: '^src/modules/[^/]+/(infrastructure|presentation)/',
      },
    },
    {
      name: 'no-domain-to-framework',
      severity: 'error',
      comment: 'Domain layer must stay framework-free',
      from: { path: '^src/modules/[^/]+/domain/' },
      to: {
        path: '^src/(common|database)/',
      },
    },
    {
      name: 'no-app-to-infra',
      severity: 'error',
      comment: 'Application layer must not import infrastructure or presentation',
      from: { path: '^src/modules/[^/]+/application/' },
      to: {
        path: '^src/modules/[^/]+/(infrastructure|presentation)/',
      },
    },
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular dependency between modules or files',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-undici-outside-graph-http-client',
      severity: 'error',
      comment:
        'Only GraphHttpClient (and its/unit specs that mock undici) may import undici for Meta Graph (ADR-012). No setGlobalDispatcher.',
      from: {
        pathNot: '(^src/common/http/graph-http\\.client\\.ts$|\\.spec\\.ts$)',
      },
      to: {
        path: 'node_modules/undici',
      },
    },
    {
      name: 'no-orphans',
      severity: 'warn',
      comment: 'Orphan module — no incoming dependencies (review if intentional)',
      from: { orphan: true, pathNot: '(main\\.ts|app\\.module\\.ts)' },
      to: {},
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
