import { describe, it } from 'vitest';
import fc from 'fast-check';

describe('toolchain', () => {
  it('runs vitest and fast-check', () => {
    fc.assert(fc.property(fc.integer(), (n) => n + 0 === n));
  });
});
