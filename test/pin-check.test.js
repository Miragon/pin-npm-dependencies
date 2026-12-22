'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ActionInputs } = require('../src/action-inputs.js');
const { PinCheck } = require('../src/pin-check.js');

function run(options) {
  const report = new PinCheck(new ActionInputs(options)).run();
  return { lines: report.toLines(), exitCode: report.exitCode };
}

describe('PinCheck', () => {
  let workspace;

  function writePkg(relPath, raw) {
    const file = path.join(workspace, relPath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof raw === 'string' ? raw : JSON.stringify(raw));
  }

  beforeEach(() => { workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'run-test-')); });
  afterEach(() => { fs.rmSync(workspace, { recursive: true, force: true }); });

  it('passes when every scanned package.json is pinned', () => {
    writePkg('package.json', { dependencies: { foo: '1.0.0' } });
    writePkg('packages/a/package.json', { devDependencies: { bar: '2.0.0' } });
    const { lines, exitCode } = run({ workspace });
    assert.equal(exitCode, 0);
    assert.equal(lines.at(-1), '\n✓ All dependencies across 2 file(s) are pinned.');
  });

  it('fails with an annotation per violation', () => {
    writePkg('package.json', { dependencies: { foo: '^1.2.3' } });
    const { lines, exitCode } = run({ workspace });
    assert.equal(exitCode, 1);
    assert.ok(lines.includes('::error file=package.json::foo: "^1.2.3" — caret/tilde range; use exact version "1.2.3"'));
  });

  it('checks only the listed files and ignores root-path', () => {
    writePkg('package.json', { dependencies: { foo: '^1.0.0' } });
    writePkg('app/package.json', { dependencies: { foo: '1.0.0' } });
    const { exitCode } = run({ workspace, files: 'app/package.json\n', rootPath: 'does-not-exist' });
    assert.equal(exitCode, 0);
  });

  it('fails when root-path does not exist', () => {
    const { lines, exitCode } = run({ workspace, rootPath: 'missing' });
    assert.equal(exitCode, 1);
    assert.match(lines[0], /^::error::root-path does not exist/);
  });

  it('fails when root-path is a file', () => {
    writePkg('package.json', {});
    const { lines, exitCode } = run({ workspace, rootPath: 'package.json' });
    assert.equal(exitCode, 1);
    assert.match(lines[0], /^::error::root-path must be a directory/);
  });

  it('warns and passes when no package.json is found', () => {
    assert.deepEqual(run({ workspace }), { lines: ['::warning::No package.json files found.'], exitCode: 0 });
  });

  it('fails on a malformed package.json', () => {
    writePkg('package.json', '{broken json');
    const { lines, exitCode } = run({ workspace });
    assert.equal(exitCode, 1);
    assert.ok(lines.some(l => l.startsWith('::error file=package.json::Could not parse package.json')));
  });

  for (const content of ['null', '[]', '"text"', '42']) {
    it(`fails on a package.json that holds ${content} instead of an object`, () => {
      writePkg('package.json', content);
      const { lines, exitCode } = run({ workspace });
      assert.equal(exitCode, 1);
      assert.ok(lines.includes('::error file=package.json::Could not parse package.json: expected a JSON object'));
    });
  }

  it('keeps a version with line breaks inside its one annotation', () => {
    writePkg('package.json', { dependencies: { foo: '^1.0.0\r\n::error::injected' } });
    const output = run({ workspace }).lines.join('\n').split(/\r|\n/);
    assert.deepEqual(output.filter(line => line.startsWith('::')), [
      '::error file=package.json::foo: "^1.0.0%0D%0A::error::injected" — caret/tilde range; use exact version "1.0.0%0D%0A::error::injected"',
    ]);
  });

  it('counts unreadable files separately from unpinned versions', () => {
    writePkg('package.json', '{broken json');
    writePkg('app/package.json', { dependencies: { foo: '^1.0.0' } });
    const { lines } = run({ workspace });
    assert.equal(lines.at(-1), '\n1 unpinned version(s), 1 unreadable file(s) found. Use exact versions (e.g. "1.2.3" not "^1.2.3").');
  });

  it('passes the peer and optional flags through', () => {
    writePkg('package.json', { peerDependencies: { p: '^1.0.0' }, optionalDependencies: { o: '^1.0.0' } });
    assert.equal(run({ workspace, checkOptional: false }).exitCode, 0);
    assert.equal(run({ workspace, checkPeer: true, checkOptional: false }).exitCode, 1);
  });

  it('prints the warnings of the scan', t => {
    writePkg('package.json', {});
    writePkg('broken/package.json', {});
    const broken = path.join(workspace, 'broken');
    const readDirectory = fs.readdirSync;
    t.mock.method(fs, 'readdirSync', (dir, options) => {
      if (dir === broken) throw Object.assign(new Error('i/o error'), { code: 'EIO' });
      return readDirectory(dir, options);
    });
    const { lines, exitCode } = run({ workspace });
    assert.equal(lines[0], `::warning::Skipped (EIO): ${broken}`);
    assert.equal(exitCode, 0);
  });

  it('does not report an unexpected error as an input error', t => {
    t.mock.method(path, 'resolve', () => { throw new RangeError('unexpected'); });
    assert.throws(() => run({ workspace }), RangeError);
  });
});
