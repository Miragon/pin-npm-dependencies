'use strict';

class Fixture {
  #value = 1;

  read(a) {
    if (a.b) {
      if (a.c) {
        if (a.d) {
          if (a.e) return this.#value;
        }
      }
    }
    return 0;
  }
}

module.exports = { Fixture };
