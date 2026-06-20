import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';

type Props = {
  width: number;
  height: number;
  onFrame: (ctx: CanvasRenderingContext2D, dt: number) => void;
};

// NATIVE fallback. 2D pixel canvas on native would use a skia/Image surface
// (dev plan M4). Web build uses PixelCanvas.web.tsx automatically.
export function PixelCanvas(_props: Props) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.bg }}>
      <PixelText color={palette.muted} size={12}>像素画面需在 Web 端运行</PixelText>
    </View>
  );
}
