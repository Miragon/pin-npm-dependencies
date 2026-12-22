'use strict';

class Fixture {
  #value = 1;

  read() {
    let value = this.#value;
    return value;
  }
}

module.exports = { Fixture };
