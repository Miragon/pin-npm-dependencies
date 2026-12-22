'use strict';

const OPERATIONS = { double: value => value * 2 };

class Fixture {
  #value = 1;

  read() {
    return OPERATIONS.double(this.#value);
  }
}

module.exports = { Fixture };
