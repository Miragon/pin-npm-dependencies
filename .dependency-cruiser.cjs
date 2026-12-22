const PURE_MODULES = '^src/(pin-policy|pin-report|action-inputs)[.]js$';
const TESTS = '[.]test[.]js$';

module.exports = {
  forbidden: [
    {
      name: 'no-cycles',
      comment: 'Modules in src depend on each other in one direction only.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'pure-modules-without-node',
      comment: 'The policy, the report and the inputs work on plain values. Files and paths belong to the locator and the check.',
      severity: 'error',
      from: { path: PURE_MODULES },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'leaf-modules-stand-alone',
      comment: 'The policy, the report, the inputs and the input error know no other module of src.',
      severity: 'error',
      from: { path: [PURE_MODULES, '^src/input-error[.]js$'] },
      to: { path: '^src/' },
    },
    {
      name: 'locator-knows-only-the-input-error',
      comment: 'Finding manifests is independent of checking and reporting them.',
      severity: 'error',
      from: { path: '^src/manifest-locator[.]js$' },
      to: { path: '^src/', pathNot: '^src/input-error[.]js$' },
    },
    {
      name: 'no-npm-packages-in-production',
      comment: 'The action runs from the repository without npm install, so production code uses only Node and src.',
      severity: 'error',
      from: { path: '^src/', pathNot: TESTS },
      to: { dependencyTypesNot: ['core', 'local'] },
    },
    {
      name: 'no-tests-in-production',
      comment: 'Production code never imports a test.',
      severity: 'error',
      from: { path: '^src/', pathNot: TESTS },
      to: { path: TESTS },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
  },
};
