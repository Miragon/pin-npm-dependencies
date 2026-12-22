'use strict';

if (__filename) require('fs');

class Fixture {
  #value = 1;

  value() {
    return this.#value;
  }
}

module.exports = { Fixture };
