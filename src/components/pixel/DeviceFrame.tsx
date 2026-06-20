import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { radius } from '@/theme/layout';

// The哈气咪 "terminal" bezel: a square screen the games render inside.
export function DeviceFrame({ size, children }: { size: number; children: React.ReactNode }) {
  const bezel = Math.round(size * 0.045);
  return (
    <View
      style={{
        width: size + bezel * 2,
        height: size + bezel * 2,
        backgroundColor: palette.ink,
        borderRadius: radius.lg,
        padding: bezel,
        borderColor: palette.goldDeep,
        borderWidth: 2,
      }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius.md,
          overflow: 'hidden',
          backgroundColor: palette.bg,
        }}
      >
        {children}
      </View>
    </View>
  );
}
