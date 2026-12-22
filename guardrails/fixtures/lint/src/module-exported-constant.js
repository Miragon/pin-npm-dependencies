'use strict';

const LIMIT = 3;

class Fixture {
  #value = 1;

  read() {
    return LIMIT + this.#value;
  }
}

module.exports = { Fixture, LIMIT };
