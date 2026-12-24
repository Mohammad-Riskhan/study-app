import { Colors, type ThemeColor } from './theme';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const TEXT_ON_BACKGROUND: [ThemeColor, ThemeColor][] = [
  ['text', 'background'],
  ['text', 'card'],
  ['textSecondary', 'background'],
  ['textSecondary', 'card'],
  ['primary', 'card'],
  ['primary', 'primaryLight'],
  ['onPrimary', 'primary'],
  ['overdue', 'background'],
  ['overdue', 'card'],
  ['successText', 'successLight'],
  ['warningText', 'warningLight'],
  ['warningText', 'card'],
  ['tabBarActive', 'tabBarBackground'],
  ['tabBarInactive', 'tabBarBackground'],
];

describe.each(['light', 'dark'] as const)('%s theme', (scheme) => {
  it.each(TEXT_ON_BACKGROUND)('%s on %s is readable (4.5:1)', (text, background) => {
    expect(contrast(Colors[scheme][text], Colors[scheme][background])).toBeGreaterThanOrEqual(4.5);
  });
});
