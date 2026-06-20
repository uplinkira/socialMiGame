import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, View } from 'react-native';
import { PixelText } from '@/components/pixel/PixelText';
import { palette } from '@/theme/palette';
import { Router } from '@/navigation/Router';
import { AppShell } from '@/components/common/AppShell';
import { GestureCursor } from '@/components/common/GestureCursor';
import { preloadCatImages } from '@/components/cat/CatScreen';
import { useGlobalCamera } from '@/input/sources/GlobalCamera';
import { useVoiceCommands } from '@/input/sources/VoiceCommands';
import { useVoiceGestures, useVoiceNav } from '@/input/voiceMap';
import { useStore } from '@/state/store';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { err?: Error }> {
  state: { err?: Error } = {};
  static getDerivedStateFromError(err: Error) { return { err }; }
  render() {
    if (this.state.err) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.bg, padding: 24 }}>
          <PixelText bold color={palette.red} size={22}>出错了</PixelText>
          <PixelText color={palette.muted} size={13} style={{ marginTop: 8, textAlign: 'center' }}>{String(this.state.err?.message ?? this.state.err)}</PixelText>
        </View>
      );
    }
    return this.props.children;
  }
}

function InputRoots() {
  // always-on accessibility inputs (camera + voice); keyboard/mouse always work too
  useGlobalCamera();
  useVoiceCommands();
  useVoiceGestures();
  useVoiceNav();
  return null;
}

export default function App() {
  const loadScores = useStore((s) => s.loadScores);
  useEffect(() => { loadScores(); preloadCatImages(); }, [loadScores]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" />
      <AppShell>
        <ErrorBoundary>
          <Router />
        </ErrorBoundary>
      </AppShell>
      <InputRoots />
      <GestureCursor />
    </SafeAreaView>
  );
}
