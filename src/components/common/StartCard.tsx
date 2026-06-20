import React, { useEffect } from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelPanel } from '@/components/pixel/PixelPanel';
import { PixelText } from '@/components/pixel/PixelText';
import { DwellButton } from '@/components/common/DwellButton';
import { voiceBus } from '@/input/voiceBus';

export function StartCard({ title, desc, onStart }: { title: string; desc: string; onStart: () => void }) {
  useEffect(() => voiceBus.subscribe((t) => {
    if (['开始', '开玩', '进入', '来吧', '出发'].some((w) => t.includes(w))) onStart();
  }), [onStart]);

  return (
    <PixelPanel color={palette.panel} style={{ alignItems: 'center', gap: 14, maxWidth: 320 }}>
      <PixelText bold color={palette.gold} size={24}>{title}</PixelText>
      <PixelText color={palette.cream} size={13} style={{ textAlign: 'center' }}>{desc}</PixelText>
      <DwellButton
        onSelect={onStart}
        style={{ backgroundColor: palette.gold, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 34, overflow: 'hidden' }}
        focusStyle={{ borderColor: palette.white }}
      >
        <PixelText bold color={palette.ink} size={18}>开始</PixelText>
      </DwellButton>
      <PixelText color={palette.muted} size={11}>停留 / 握拳 / 说"开始"</PixelText>
    </PixelPanel>
  );
}
