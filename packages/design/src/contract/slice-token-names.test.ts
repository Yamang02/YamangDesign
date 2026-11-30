import { expect, it } from 'vitest';
import { sliceTokenNames } from './slice-token-names.js';

it('contains no duplicate public Slice Token names', () => {
  expect(new Set(sliceTokenNames).size).toBe(sliceTokenNames.length);
});

it('uses the ds namespace and kebab-case names', () => {
  for (const tokenName of sliceTokenNames) {
    expect(tokenName).toMatch(/^--ds-[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});
