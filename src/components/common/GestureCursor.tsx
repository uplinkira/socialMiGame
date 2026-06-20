import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { palette } from '@/theme/palette';
import { useInputSnapshot } from '@/input/useInput';
import { useCameraModeValue } from '@/input/cameraMode';

const S = 84;   // crosshair size
const T = 6;    // arm thickness
const GAP = 16; // center gap
const ARM = S / 2 - GAP;

// Big pixel crosshair cursor at the camera hand position (menus only).
export function GestureCursor() {
  const { width, height } = useWindowDimensions();
  const s = useInputSnapshot();
  const mode = useCameraModeValue();
  if (mode !== 'menu' || !s.present) return null;
  const x = s.x * width;
  const y = s.y * height;
  const bar: any = { position: 'absolute', backgroundColor: palette.gold, borderColor: palette.ink, borderWidth: 1 };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - S / 2, top: y - S / 2, width: S, height: S }}>
      <View style={[bar, { left: (S - T) / 2, top: 0, width: T, height: ARM }]} />
      <View style={[bar, { left: (S - T) / 2, top: S / 2 + GAP, width: T, height: ARM }]} />
      <View style={[bar, { top: (S - T) / 2, left: 0, width: ARM, height: T }]} />
      <View style={[bar, { top: (S - T) / 2, left: S / 2 + GAP, width: ARM, height: T }]} />
      <View style={{ position: 'absolute', left: S / 2 - 3, top: S / 2 - 3, width: 6, height: 6, backgroundColor: palette.white }} />
    </View>
  );
}
