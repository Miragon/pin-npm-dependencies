'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ActionInputs } = require('../../src/action-inputs.js');
const { PinPolicy } = require('../../src/pin-policy.js');

function read(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', '..', relativePath), 'utf8');
}

function tableRowsBelow(markdown, heading) {
  const section = markdown.split(`\n## ${heading}\n`)[1].split('\n## ')[0];
  const [, , ...rows] = section.split('\n').filter(line => line.startsWith('|'));
  return rows.map(row => row.split(/(?<!\\)\|/).slice(1, -1));
}

function codeSpansIn(cell) {
  return [...cell.matchAll(/`([^`]+)`/g)].map(([, code]) => code.replaceAll('\\|', '|'));
}

function reasonFor(version) {
  const [violation] = new PinPolicy().violationsIn({ dependencies: { example: version } });
  return violation?.reason;
}

describe('docs/reference/rules.md', () => {
  const flagged = tableRowsBelow(read('docs/reference/rules.md'), 'Flagged')
    .map(([reasons, examples]) => ({ reasons: codeSpansIn(reasons), examples: codeSpansIn(examples) }));

  for (const { reasons, examples } of flagged) {
    it(`names examples that are flagged as ${reasons.join(' or ')}`, () => {
      const actualReasons = examples.map(example => reasonFor(example));
      assert.ok(actualReasons.every(reason => reasons.includes(reason)), `${examples} → ${actualReasons}`);
      assert.deepEqual([...new Set(actualReasons)].sort(), [...reasons].sort());
    });
  }

  it('lists every reason of the policy', () => {
    const reasonsInCode = [...read('src/pin-policy.js').matchAll(/reason: '([^']+)'/g)].map(([, reason]) => reason);
    assert.deepEqual(flagged.flatMap(({ reasons }) => reasons).sort(), reasonsInCode.sort());
  });
});

describe('action inputs', () => {
  const inputsSection = read('action.yml').split('\ninputs:\n')[1].split(/\n(?=\S)/)[0];
  const defaultsInAction = Object.fromEntries(
    [...inputsSection.matchAll(/^ {2}([\w-]+):\n(?: {4}.*\n)*? {4}default: '(.*)'$/gm)].map(([, name, value]) => [name, value]),
  );

  it('are declared in action.yml with a default each', () => {
    const declaredNames = [...inputsSection.matchAll(/^ {2}([\w-]+):$/gm)].map(([, name]) => name);
    assert.ok(declaredNames.length > 0);
    assert.deepEqual(Object.keys(defaultsInAction), declaredNames);
  });

  it('have the same names and defaults in docs/reference/inputs.md', () => {
    const defaultsInDocs = Object.fromEntries(
      tableRowsBelow(read('docs/reference/inputs.md'), 'Inputs')
        .map(([name, value]) => [codeSpansIn(name)[0], codeSpansIn(value)[0].slice(1, -1)]),
    );
    assert.deepEqual(defaultsInDocs, defaultsInAction);
  });

  it('are exactly the ones ActionInputs reads', () => {
    const variablesRead = new Set();
    ActionInputs.fromEnv(new Proxy({}, { get: (_, variable) => void variablesRead.add(variable) }));
    const inputVariables = [...variablesRead].filter(variable => variable.startsWith('INPUT_'));
    assert.deepEqual(inputVariables.sort(), Object.keys(defaultsInAction).map(name => `INPUT_${name.toUpperCase()}`).sort());
  });

  it('have the same defaults in ActionInputs', () => {
    const env = Object.fromEntries(Object.entries(defaultsInAction).map(([name, value]) => [`INPUT_${name.toUpperCase()}`, value]));
    assert.deepEqual(ActionInputs.fromEnv({}), ActionInputs.fromEnv(env));
  });
});
