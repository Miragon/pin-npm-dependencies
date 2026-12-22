'use strict';

class Fixture {
  #value = 1;

  read(parse) {
    try {
      return parse(this.#value);
    } catch (error) {
      throw new Error(error.message);
    }
  }
}

module.exports = { Fixture };
