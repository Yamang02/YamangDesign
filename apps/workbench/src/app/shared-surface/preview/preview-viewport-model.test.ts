import { describe, expect, it } from 'vitest';
import { getPreviewDisplayScale } from './preview-viewport-model';

describe('independent Preview viewport scale', () => {
  it('scales the displayed frame without changing its logical width', () => {
    expect(getPreviewDisplayScale(768, 384)).toBe(0.5);
    expect(getPreviewDisplayScale(768, 900)).toBe(1);
    expect(getPreviewDisplayScale(0, 384)).toBe(1);
  });
});
