import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { ConsolePage } from '@/components/common/ConsolePage';
import { DwellButton } from '@/components/common/DwellButton';
import { useCameraMode } from '@/input/cameraMode';
import { GAMES } from '@/games/registry';
import type { ScreenName } from '@/navigation/routes';
import { useStore } from '@/state/store';

type Tile = { glyph: string; title: string; sub: string; accent: string; route: ScreenName };

// game id → representative 汉字 used as a pixel-text "icon"
const GLYPH: Record<string, string> = {
  catchFortune: '财', luckyRps: '拳', blowBubbles: '泡', luckyBeat: '舞',
  shoutBoom: '喊', faceMatch: '脸', pixelDiner: '餐',
};

export function GameHubScreen() {
  const navigate = useStore((s) => s.navigate);
  useCameraMode('menu');

  const tiles: Tile[] = [
    ...GAMES.map((g) => ({ glyph: GLYPH[g.id] ?? '玩', title: g.title, sub: g.subtitle, accent: g.accent, route: g.route })),
    { glyph: '桌', title: '桌游搭子', sub: '教规则·补位·主持', accent: palette.purple, route: 'tabletop' },
    { glyph: '单', title: '无接触点单', sub: '抬手语音点单', accent: palette.green, route: 'ordering' },
  ];

  return (
    <ConsolePage title="游戏厅">
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between' }}>
        {tiles.map((t, i) => (
          <DwellButton
            key={t.route}
            onSelect={() => navigate(t.route)}
            style={{ width: '31.8%', height: '31.5%', backgroundColor: palette.panel, borderColor: palette.line, borderWidth: 2, borderRadius: 8, overflow: 'hidden', flexDirection: 'row' }}
            focusStyle={{ borderColor: t.accent }}
          >
            <View style={{ width: '34%', backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center', borderRightWidth: 2, borderRightColor: t.accent }}>
              <PixelText bold color={t.accent} size={46}>{t.glyph}</PixelText>
            </View>
            <View style={{ flex: 1, padding: 12, justifyContent: 'space-between' }}>
              <PixelText color={palette.muted} size={12}>{String(i + 1).padStart(2, '0')}</PixelText>
              <View>
                <PixelText bold color={palette.cream} size={18}>{t.title}</PixelText>
                <PixelText color={palette.muted} size={12}>{t.sub}</PixelText>
              </View>
            </View>
          </DwellButton>
        ))}
      </View>
    </ConsolePage>
  );
}
