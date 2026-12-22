'use strict';

class Fixture {
  #value = 1;

  read() {
    return process.cwd() + this.#value;
  }
}

module.exports = { Fixture };
