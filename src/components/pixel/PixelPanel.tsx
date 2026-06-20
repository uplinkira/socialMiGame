import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { palette } from '@/theme/palette';
import { radius } from '@/theme/layout';

type Props = {
  children?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  color?: string;
  border?: string;
  pad?: number;
};

// Chunky bordered panel with hard offset shadow for a pixel/retro feel.
export function PixelPanel({ children, style, color = palette.panel, border = palette.line, pad = 12 }: Props) {
  return (
    <View
      style={[
        {
          backgroundColor: color,
          borderColor: border,
          borderWidth: 2,
          borderRadius: radius.md,
          padding: pad,
        },
        style as ViewStyle,
      ]}
    >
      {children}
    </View>
  );
}
