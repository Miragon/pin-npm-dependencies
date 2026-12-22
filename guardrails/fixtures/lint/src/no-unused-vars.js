'use strict';

class Fixture {
  #value = 1;

  read() {
    const unused = 1;
    return this.#value;
  }
}

module.exports = { Fixture };
