import { MAX_STAGE } from '@/config/constants';

// Compute the square stage size for the demo "device" viewport.
export function stageSize(winW: number, winH: number): number {
  const usable = Math.min(winW - 32, winH - 220);
  return Math.max(280, Math.min(MAX_STAGE, usable));
}

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 32,
};
