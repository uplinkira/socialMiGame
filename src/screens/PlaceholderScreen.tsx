import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { CatScreen } from '@/components/cat/CatScreen';
import { ConsolePage } from '@/components/common/ConsolePage';

export function PlaceholderScreen({ title, note }: { title: string; note?: string }) {
  return (
    <ConsolePage title={title}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <CatScreen width={240} mood="hmm" />
        <PixelText color={palette.muted} size={13} style={{ textAlign: 'center', maxWidth: 360 }}>
          {note ?? '该功能已在开发计划中（见 gameCat/dev），即将上线。'}
        </PixelText>
      </View>
    </ConsolePage>
  );
}
