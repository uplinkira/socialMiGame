import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, View } from 'react-native';
import { Router } from '@/navigation/Router';
import { AppShell } from '@/components/common/AppShell';
import { GestureCursor } from '@/components/common/GestureCursor';
import { PixelText } from '@/components/pixel/PixelText';
import { palette } from '@/theme/palette';
import { useGlobalCamera } from '@/input/sources/GlobalCamera';
import { useVoiceCommands } from '@/input/sources/VoiceCommands';
import { useVoiceGestures, useVoiceNav } from '@/input/voiceMap';
import { useStore } from '@/state/store';

function InputRoots() {
  // always-on accessibility inputs (camera + voice); keyboard/mouse always work too
  useGlobalCamera();
  useVoiceCommands();
  useVoiceGestures();
  useVoiceNav();
  return null;
}

function StatusHint() {
  const cam = useStore((s) => s.camStatus);
  const voice = useStore((s) => s.voiceStatus);
  const dot = (ok: boolean, bad: boolean) => (ok ? palette.green : bad ? palette.red : palette.gold);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 14, bottom: 12, gap: 3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot(cam === 'on', cam === 'denied') }} />
        <PixelText color={palette.muted} size={12}>{cam === 'on' ? '手势：移动手=光标 · 停留/握拳=选择' : cam === 'loading' ? '正在开启摄像头…' : '摄像头未开 · 可用鼠标键盘'}</PixelText>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot(voice === 'on', voice === 'denied' || voice === 'unsupported') }} />
        <PixelText color={palette.muted} size={12}>{voice === 'on' ? '语音：说游戏名 / 返回 / 石头…' : voice === 'unsupported' ? '语音需用 Chrome' : '语音未开 · 可用鼠标键盘'}</PixelText>
      </View>
    </View>
  );
}

export default function App() {
  const loadScores = useStore((s) => s.loadScores);
  useEffect(() => { loadScores(); }, [loadScores]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" />
      <AppShell>
        <Router />
      </AppShell>
      <InputRoots />
      <StatusHint />
      <GestureCursor />
    </SafeAreaView>
  );
}
