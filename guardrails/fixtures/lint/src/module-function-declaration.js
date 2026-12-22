'use strict';

function double(value) {
  return value * 2;
}

class Fixture {
  #value = 1;

  read() {
    return double(this.#value);
  }
}

module.exports = { Fixture };
