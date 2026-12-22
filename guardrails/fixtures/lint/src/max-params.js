'use strict';

class Fixture {
  #value = 1;

  sum(a, b, c, d) {
    return a + b + c + d + this.#value;
  }
}

module.exports = { Fixture };
