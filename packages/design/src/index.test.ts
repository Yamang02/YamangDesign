import { expect, it } from 'vitest';
import * as design from './index.js';

it('loads the package entry point', () => {
  expect(Object.keys(design)).toEqual([]);
});
