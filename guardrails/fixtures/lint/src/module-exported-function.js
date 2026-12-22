'use strict';

class Fixture {
  #value = 1;

  value() {
    return this.#value;
  }
}

module.exports = { Fixture, double: value => value * 2 };
