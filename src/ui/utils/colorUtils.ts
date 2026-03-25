/**
 * Converts a hex color string to an rgba() string.
 * @param hex   e.g. '#2D7EF8' or '#fff'
 * @param alpha opacity between 0 and 1
 */
export const hexToRgba = (hex: string, alpha: number): string => {
  const sanitized = hex.replace('#', '');
  const expanded =
    sanitized.length === 3
      ? sanitized
          .split('')
          .map(c => c + c)
          .join('')
      : sanitized;

  const r = parseInt(expanded.substring(0, 2), 16);
  const g = parseInt(expanded.substring(2, 4), 16);
  const b = parseInt(expanded.substring(4, 6), 16);

  return `rgba(${r},${g},${b},${alpha})`;
};
