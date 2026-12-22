'use strict';
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PROJECT_ROOT = path.join(__dirname, '..', '..');
const FIXTURES = path.join(__dirname, 'fixtures', 'lint');
const OXLINT = path.join(PROJECT_ROOT, 'node_modules', 'oxlint', 'bin', 'oxlint');
const PLUGIN = path.join('test', 'guardrails', 'oxlint-plugin-class-module.mjs');

const ONE_CLASS_PER_MODULE = 'class-module(one-class-per-module)';

const EXPECTED_FINDING_BY_FIXTURE = {
  'no-var.js': ['eslint(no-var)', 'Unexpected var'],
  'prefer-const.js': ['eslint(prefer-const)', 'never reassigned'],
  'preserve-caught-error.js': ['eslint(preserve-caught-error)', 'cause'],
  'no-unused-vars.js': ['eslint(no-unused-vars)', 'never used'],
  'no-console.js': ['eslint(no-console)', 'console'],
  'no-restricted-globals.js': ['eslint(no-restricted-globals)', 'process'],
  'complexity.js': ['eslint(complexity)', 'Maximum allowed is 10'],
  'max-depth.js': ['eslint(max-depth)', 'Maximum allowed is 3'],
  'max-params.js': ['eslint(max-params)', 'Maximum allowed is 3'],
  'max-lines-per-function.js': ['eslint(max-lines-per-function)', 'Maximum allowed is 40'],
  'max-lines.js': ['eslint(max-lines)', 'Maximum allowed is 150'],
  'module-function-declaration.js': [ONE_CLASS_PER_MODULE, 'A function outside a class'],
  'module-arrow-function.js': [ONE_CLASS_PER_MODULE, 'A function outside a class'],
  'module-function-table.js': [ONE_CLASS_PER_MODULE, 'A function outside a class'],
  'module-exported-function.js': [ONE_CLASS_PER_MODULE, 'Export only the class'],
  'module-exported-constant.js': [ONE_CLASS_PER_MODULE, 'Export only the class'],
  'module-mutable-state.js': [ONE_CLASS_PER_MODULE, 'Mutable state'],
  'module-second-class.js': [ONE_CLASS_PER_MODULE, 'More than one class'],
  'module-class-expression.js': [ONE_CLASS_PER_MODULE, 'More than one class'],
  'module-static-only.js': [ONE_CLASS_PER_MODULE, 'static members only'],
  'module-without-class.js': [ONE_CLASS_PER_MODULE, 'exactly one class'],
  'module-statement.js': [ONE_CLASS_PER_MODULE, 'stand on module level'],
  'version-utils.js': [ONE_CLASS_PER_MODULE, 'utility module'],
  'helper.js': [ONE_CLASS_PER_MODULE, 'utility module'],
};

const ALLOWED_FIXTURES = ['allowed-module.js', 'index.js', 'action-inputs.js', 'helpers.js'];

describe('lint rules fire on their fixtures', () => {
  let workDir;
  let diagnostics;

  function copyIntoWorkDir(relativePath) {
    fs.cpSync(path.join(PROJECT_ROOT, relativePath), path.join(workDir, relativePath));
  }

  function findingsIn(fixture) {
    return diagnostics.filter(({ filename }) => path.basename(filename) === fixture);
  }

  before(() => {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lint-fixtures-'));
    fs.cpSync(FIXTURES, workDir, { recursive: true });
    copyIntoWorkDir('.oxlintrc.json');
    copyIntoWorkDir(PLUGIN);
    const run = spawnSync(process.execPath, [OXLINT, '--format', 'json', 'src', 'test'], { cwd: workDir, encoding: 'utf8' });
    diagnostics = JSON.parse(run.stdout).diagnostics;
  });
  after(() => fs.rmSync(workDir, { recursive: true, force: true }));

  for (const [fixture, [rule, message]] of Object.entries(EXPECTED_FINDING_BY_FIXTURE)) {
    it(`${fixture} reports only ${rule}`, () => {
      const findings = findingsIn(fixture);
      assert.deepEqual([...new Set(findings.map(({ code }) => code))], [rule]);
      assert.ok(findings.some(finding => `${finding.message} ${finding.help}`.includes(message)), JSON.stringify(findings));
    });
  }

  for (const fixture of ALLOWED_FIXTURES) {
    it(`${fixture} stays clean`, () => assert.deepEqual(findingsIn(fixture), []));
  }

  it('covers every fixture', () => {
    const expected = [...Object.keys(EXPECTED_FINDING_BY_FIXTURE), ...ALLOWED_FIXTURES];
    assert.deepEqual(['src', 'test'].flatMap(folder => fs.readdirSync(path.join(FIXTURES, folder))).sort(), expected.sort());
  });
});
