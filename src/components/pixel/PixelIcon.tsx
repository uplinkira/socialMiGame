import React, { useCallback } from 'react';
import { View } from 'react-native';
import { PixelCanvas } from '@/pixel/PixelCanvas';
import { drawSprite, type Sprite } from '@/pixel/sprites';

// Renders a string-art sprite as a crisp scaled pixel icon (web canvas).
export function PixelIcon({ sprite, size }: { sprite: Sprite; size: number }) {
  const w = sprite[0].length;
  const h = sprite.length;
  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, w, h);
    drawSprite(ctx, sprite, 0, 0, 1);
  }, [sprite, w, h]);
  return (
    <View style={{ width: size, height: Math.round((size * h) / w) }}>
      <PixelCanvas width={w} height={h} onFrame={draw} />
    </View>
  );
}
