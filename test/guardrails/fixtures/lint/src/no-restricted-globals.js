'use strict';

class Fixture {
  #value = 1;

  read() {
    return process.env.VALUE || this.#value;
  }
}

module.exports = { Fixture };
