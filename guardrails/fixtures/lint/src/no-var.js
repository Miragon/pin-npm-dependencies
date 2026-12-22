'use strict';

class Fixture {
  #value = 1;

  read() {
    var value = this.#value;
    return value;
  }
}

module.exports = { Fixture };
