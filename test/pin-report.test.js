'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { PinReport } = require('../src/pin-report.js');

const VIOLATION = { name: 'foo', version: '^1.0.0', reason: 'caret/tilde range', suggestion: 'use exact version "1.0.0"' };

describe('PinReport', () => {
  it('escapes %, carriage returns and line feeds in every annotation text', () => {
    const report = new PinReport();
    report.addWarning('100%\r\nskipped');
    report.addUnreadableFile('package.json', '100%\r\nbroken');
    report.addFile('package.json', [{ ...VIOLATION, name: '100%\r\nfoo' }]);
    const annotations = report.toLines().filter(line => line.startsWith('::'));
    assert.deepEqual(annotations, [
      '::warning::100%25%0D%0Askipped',
      '::error file=package.json::Could not parse package.json: 100%25%0D%0Abroken',
      '::error file=package.json::100%25%0D%0Afoo: "^1.0.0" — caret/tilde range; use exact version "1.0.0"',
    ]);
  });

  it('escapes the message of an input error', () => {
    assert.deepEqual(PinReport.failedInput('missing: a\n::error::b%').toLines(), ['::error::missing: a%0A::error::b%25']);
  });

  it('escapes colons and commas in the file property', () => {
    const report = new PinReport();
    report.addFile('a:b,c%\r\n/package.json', [VIOLATION]);
    report.addUnreadableFile('a:b,c/package.json', 'broken');
    const files = report.toLines().filter(line => line.startsWith('::')).map(line => line.split('::')[1]);
    assert.deepEqual(files, ['error file=a%3Ab%2Cc%25%0D%0A/package.json', 'error file=a%3Ab%2Cc/package.json']);
  });

  it('replaces line breaks of a path in the log lines', () => {
    const report = new PinReport();
    report.addFile('a\r\n::error::b/package.json', []);
    assert.deepEqual(report.toLines().slice(0, 2), [
      'Checking "a  ::error::b/package.json" for pinned versions...',
      '  ✓ a  ::error::b/package.json',
    ]);
  });

  it('prints a ✓ only for a file without findings', () => {
    const report = new PinReport();
    report.addFile('a/package.json', []);
    report.addFile('b/package.json', [VIOLATION]);
    assert.deepEqual(report.toLines(), [
      'Checking "a/package.json" for pinned versions...',
      '  ✓ a/package.json',
      'Checking "b/package.json" for pinned versions...',
      '::error file=b/package.json::foo: "^1.0.0" — caret/tilde range; use exact version "1.0.0"',
      '\n1 unpinned version(s) found. Use exact versions (e.g. "1.2.3" not "^1.2.3").',
    ]);
  });

  it('names only unreadable files when every version is pinned', () => {
    const report = new PinReport();
    report.addUnreadableFile('package.json', 'broken');
    assert.deepEqual(report.toLines(), [
      'Checking "package.json" for pinned versions...',
      '::error file=package.json::Could not parse package.json: broken',
      '\n1 unreadable file(s) found. Use exact versions (e.g. "1.2.3" not "^1.2.3").',
    ]);
  });
});
