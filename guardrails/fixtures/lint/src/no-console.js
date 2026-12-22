'use strict';

class Fixture {
  #value = 1;

  print() {
    console.log(this.#value);
  }
}

module.exports = { Fixture };
