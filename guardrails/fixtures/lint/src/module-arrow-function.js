'use strict';

const double = value => value * 2;

class Fixture {
  #value = 1;

  read() {
    return double(this.#value);
  }
}

module.exports = { Fixture };
