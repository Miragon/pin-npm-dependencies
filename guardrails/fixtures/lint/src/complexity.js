'use strict';

class Fixture {
  #value = 1;

  read(flags) {
    return this.#value
      || flags.f0
      || flags.f1
      || flags.f2
      || flags.f3
      || flags.f4
      || flags.f5
      || flags.f6
      || flags.f7
      || flags.f8
      || flags.f9;
  }
}

module.exports = { Fixture };
