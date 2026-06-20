import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { PixelPanel } from '@/components/pixel/PixelPanel';
import { DwellButton } from '@/components/common/DwellButton';
import { ConsolePage } from '@/components/common/ConsolePage';
import { useStore } from '@/state/store';

function Chip({ label, onPress, on }: { label: string; onPress: () => void; on?: boolean }) {
  return (
    <DwellButton
      onSelect={onPress}
      style={{ backgroundColor: on ? palette.green : palette.panelLight, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 18, overflow: 'hidden' }}
      focusStyle={{ borderColor: palette.white }}
    >
      <PixelText bold color={on ? palette.white : palette.cream} size={15}>{label}</PixelText>
    </DwellButton>
  );
}

export function SettingsScreen() {
  const soundOn = useStore((s) => s.soundOn);
  const toggleSound = useStore((s) => s.toggleSound);
  const clearScores = useStore((s) => s.clearScores);

  return (
    <ConsolePage title="设置">
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <PixelPanel style={{ width: 380, gap: 18 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <PixelText color={palette.cream} size={15}>音效</PixelText>
            <Chip label={soundOn ? '开' : '关'} on={soundOn} onPress={toggleSound} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <PixelText color={palette.cream} size={15}>排行榜</PixelText>
            <Chip label="清空记录" onPress={clearScores} />
          </View>
        </PixelPanel>
      </View>
    </ConsolePage>
  );
}
