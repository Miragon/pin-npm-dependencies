'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ActionInputs } = require('../../src/action-inputs.js');

function read(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', '..', relativePath), 'utf8');
}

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
