import { Platform } from 'react-native';

// Pixel-ish look without bundling a font: chunky monospace + spacing.
// (Real pixel font can be dropped in at M4 per dev plan.)
export const pixelFont = Platform.select({
  web: '"Courier New", ui-monospace, monospace',
  default: 'monospace',
});

export const typography = {
  family: pixelFont,
  h1: 30,
  h2: 22,
  h3: 18,
  body: 15,
  small: 12,
  tiny: 10,
} as const;
