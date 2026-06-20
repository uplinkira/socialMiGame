import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { DevControls } from '@/components/menu/DevControls';
import { useCameraMode, type CameraMode } from '@/input/cameraMode';
import type { InputTrack } from '@/games/registry';
import { useStore } from '@/state/store';

const modeForTracks = (tracks: InputTrack[]): CameraMode =>
  tracks.includes('pose') ? 'pose'
    : tracks.includes('expression') ? 'face'
      : tracks.includes('gesture') ? 'gesture'
        : tracks.includes('position') ? 'position'
          : 'menu';

type Props = {
  title: string;
  tracks: InputTrack[];
  hint?: string;
  playing?: boolean; // true = active gameplay (use体感/手势); false = menu/intro/over (use cursor)
  children: React.ReactNode; // game layers, filling the console screen
};

// Games fill the whole console screen (AppShell provides the bezel). Demo-only
// back / 模拟输入 float in the corners as a collapsible overlay.
export function PixelGameShell({ title, tracks, hint, playing = false, children }: Props) {
  const goBack = useStore((s) => s.goBack);
  const [open, setOpen] = useState(false);
  // gameplay → body control; otherwise (intro/over overlay) → cursor mode so the
  // start/再来/返回 buttons are reachable by gesture & the cursor shows.
  useCameraMode(playing ? modeForTracks(tracks) : 'menu');

  return (
    <View style={{ flex: 1, position: 'relative' }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>{children}</View>

      <Pressable onPress={goBack} hitSlop={10} style={btn('left')}>
        <PixelText color={palette.gold} size={13}>‹ 返回</PixelText>
      </Pressable>

      <Pressable onPress={() => setOpen((o) => !o)} style={btn('right')}>
        <PixelText color={palette.cream} size={13}>{open ? '收起' : '模拟'}</PixelText>
      </Pressable>

      {open ? (
        <View style={{ position: 'absolute', top: 44, right: 10, width: 260, maxHeight: '82%', backgroundColor: 'rgba(42,19,22,0.95)', borderColor: palette.line, borderWidth: 1, borderRadius: 8 }}>
          <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
            <PixelText bold color={palette.cream} size={14}>{title}</PixelText>
            {hint ? <PixelText color={palette.muted} size={11}>{hint}</PixelText> : null}
            <View style={{ borderTopWidth: 1, borderColor: palette.line, paddingTop: 8 }}>
              <DevControls tracks={tracks} />
            </View>
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const btn = (side: 'left' | 'right') =>
  ({
    position: 'absolute' as const,
    top: 10,
    [side]: 10,
    backgroundColor: palette.panel,
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 9,
  });
