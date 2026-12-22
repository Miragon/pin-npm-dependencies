'use strict';
const path = require('path');
const { Fixture } = require('./max-params.js');

const SKIPPED = new Set(['dist']);
const PATTERN = /x/;

class Allowed extends Fixture {
  static #double(value) {
    return value * 2;
  }

  accepts(name) {
    return !SKIPPED.has(path.basename(name)) && PATTERN.test(name) && Allowed.#double(1) > 0;
  }
}

module.exports = { Allowed };
