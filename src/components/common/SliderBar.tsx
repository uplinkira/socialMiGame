import React, { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { palette } from '@/theme/palette';
import { clamp } from '@/utils/math';

// Minimal slider (RN core has none). Reports 0..1 as the user drags.
export function SliderBar({
  onChange,
  value,
  color = palette.gold,
}: {
  onChange: (v: number) => void;
  value?: number;
  color?: string;
}) {
  const [w, setW] = useState(1);
  const wRef = useRef(1);
  wRef.current = w;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => onChange(clamp(e.nativeEvent.locationX / wRef.current, 0, 1)),
      onPanResponderMove: (e) => onChange(clamp(e.nativeEvent.locationX / wRef.current, 0, 1)),
    })
  ).current;

  const frac = clamp(value ?? 0.5, 0, 1);
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      {...pan.panHandlers}
      style={{ height: 34, justifyContent: 'center' }}
    >
      <View style={{ height: 10, backgroundColor: palette.panelLight, borderRadius: 999, borderWidth: 2, borderColor: palette.line }} />
      <View
        style={{
          position: 'absolute',
          left: `${frac * 100}%`,
          marginLeft: -12,
          width: 24,
          height: 24,
          borderRadius: 999,
          backgroundColor: color,
          borderWidth: 2,
          borderColor: palette.ink,
        }}
      />
    </View>
  );
}
