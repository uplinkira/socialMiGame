import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { DwellButton } from '@/components/common/DwellButton';
import { CatFull, type Mood } from '@/components/cat/CatScreen';
import { voiceBus } from '@/input/voiceBus';

// Full-screen game-over: the cat's whole face reacts behind a big score.
// Triple-input: dwell/fist on the buttons, or say 再来 / 返回.
export function CatResult({
  title = '本局结束',
  score,
  detail,
  onReplay,
  onExit,
  mood = 'happy',
}: {
  title?: string;
  score: number;
  detail?: string;
  onReplay: () => void;
  onExit: () => void;
  mood?: Mood;
}) {
  useEffect(() => voiceBus.subscribe((t) => {
    if (['再来', '再玩', '重来', '再一局'].some((w) => t.includes(w))) onReplay();
    else if (['返回', '退出', '回去'].some((w) => t.includes(w))) onExit();
  }), [onReplay, onExit]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <CatFull mood={mood} dim={0.45} />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 10 }]}>
        <PixelText bold color={palette.cream} size={22}>{title}</PixelText>
        <PixelText bold color={palette.gold} size={64}>{score}</PixelText>
        {detail ? <PixelText color={palette.goldLight} size={14}>{detail}</PixelText> : null}
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 8 }}>
          <DwellButton onSelect={onReplay} style={btn(palette.gold)} focusStyle={{ borderColor: palette.white }}>
            <PixelText bold color={palette.ink} size={18}>再来</PixelText>
          </DwellButton>
          <DwellButton onSelect={onExit} style={btn(palette.panelLight)} focusStyle={{ borderColor: palette.white }}>
            <PixelText bold color={palette.cream} size={18}>返回</PixelText>
          </DwellButton>
        </View>
        <PixelText color={palette.muted} size={11}>停留 / 握拳 / 说"再来" · "返回"</PixelText>
      </View>
    </View>
  );
}

const btn = (bg: string): any => ({ backgroundColor: bg, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 11, paddingHorizontal: 26, overflow: 'hidden' });
