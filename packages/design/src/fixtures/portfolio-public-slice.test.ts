import { expect, it } from 'vitest';
import { expectedPortfolioPublicTheme } from './portfolio-public-slice.expected.js';
import { portfolioPublicSliceInput } from './portfolio-public-slice.fixture.js';

it('shares typed Portfolio Public vertical-slice definitions across phases', () => {
  expect(portfolioPublicSliceInput.resolution.theme.id).toBe('theme.portfolio-public');
  expect(portfolioPublicSliceInput.recipes).toHaveLength(5);
  expect(portfolioPublicSliceInput.compositions.map(({ primitive }) => primitive)).toEqual([
    'container',
    'grid',
    'stack',
  ]);
  expect(portfolioPublicSliceInput.content.map(({ kind }) => kind)).toEqual([
    'heading',
    'paragraph',
    'list',
    'code-block',
    'table',
  ]);

  if (expectedPortfolioPublicTheme !== null) {
    expect(expectedPortfolioPublicTheme.themeId).toBe('theme.portfolio-public');
  }
});
