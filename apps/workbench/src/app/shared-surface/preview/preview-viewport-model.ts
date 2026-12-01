export function getPreviewDisplayScale(logicalViewportWidth: number, availableWidth: number): number {
  if (availableWidth <= 0 || logicalViewportWidth <= 0) return 1;
  return Math.min(1, availableWidth / logicalViewportWidth);
}
