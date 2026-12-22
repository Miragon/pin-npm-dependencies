'use strict';

let count = 0;

class Fixture {
  #value = 1;

  next() {
    count += this.#value;
    return count;
  }
}

module.exports = { Fixture };
