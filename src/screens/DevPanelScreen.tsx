import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { PixelPanel } from '@/components/pixel/PixelPanel';
import { DevControls } from '@/components/menu/DevControls';
import { ConsolePage } from '@/components/common/ConsolePage';
import { useInputSnapshot } from '@/input/useInput';

export function DevPanelScreen() {
  const snap = useInputSnapshot();
  return (
    <ConsolePage title="调试面板">
      <View style={{ flex: 1, flexDirection: 'row', gap: 16 }}>
        <View style={{ flex: 1, gap: 12 }}>
          <PixelText color={palette.muted} size={12}>无摄像头时用这里模拟全部体感/语音/表情输入（也内置在每个游戏里）。</PixelText>
          <PixelPanel style={{ gap: 4 }}>
            <PixelText color={palette.cream} size={12}>实时输入快照</PixelText>
            <PixelText color={palette.gold} size={13}>x={snap.x.toFixed(2)}  y={snap.y.toFixed(2)}  voice={snap.voiceLevel.toFixed(2)}</PixelText>
          </PixelPanel>
        </View>
        <View style={{ flex: 1 }}>
          <PixelPanel>
            <DevControls tracks={['position', 'gesture', 'pose', 'expression', 'voice']} />
          </PixelPanel>
        </View>
      </View>
    </ConsolePage>
  );
}
