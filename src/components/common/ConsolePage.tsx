import React from 'react';
import { Pressable, View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { useCameraMode } from '@/input/cameraMode';
import { useStore } from '@/state/store';

// A single console screen: pixel header (back + title) + fill content, NO scroll.
// All ConsolePage screens are menus → cursor (camera) + voice available.
export function ConsolePage({
  title,
  back = true,
  right,
  children,
}: {
  title: string;
  back?: boolean;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  const goBack = useStore((s) => s.goBack);
  useCameraMode('menu');
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <View style={{ width: 90 }}>
          {back ? (
            <Pressable onPress={goBack} hitSlop={10}><PixelText color={palette.gold} size={15}>‹ 返回</PixelText></Pressable>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <View style={{ width: 8, height: 8, backgroundColor: palette.red, borderRadius: 2 }} />
              <PixelText color={palette.cream} size={14}>会客咪</PixelText>
            </View>
          )}
        </View>
        <PixelText bold color={palette.cream} size={18}>{title}</PixelText>
        <View style={{ width: 80, alignItems: 'flex-end' }}>{right}</View>
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
