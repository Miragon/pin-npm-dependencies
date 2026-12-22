'use strict';

class Second extends Map {}

class Fixture {
  #value = 1;

  read() {
    return new Second(this.#value);
  }
}

module.exports = { Fixture };
