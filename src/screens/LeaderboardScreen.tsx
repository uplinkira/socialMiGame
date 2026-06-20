import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { ConsolePage } from '@/components/common/ConsolePage';
import { getGame } from '@/games/registry';
import { useStore } from '@/state/store';

export function LeaderboardScreen() {
  const scores = useStore((s) => s.scores);
  const top = scores.slice(0, 16);
  const col1 = top.slice(0, 8);
  const col2 = top.slice(8, 16);

  return (
    <ConsolePage title="本机排行榜">
      {scores.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <PixelText color={palette.muted} size={14}>还没有记录，去玩一局吧～</PixelText>
        </View>
      ) : (
        <View style={{ flex: 1, flexDirection: 'row', gap: 24 }}>
          {[col1, col2].map((col, ci) =>
            col.length ? (
              <View key={ci} style={{ flex: 1, gap: 8 }}>
                {col.map((e, i) => {
                  const rank = ci * 8 + i + 1;
                  return (
                    <View key={e.at} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: palette.panel, borderColor: rank <= 3 ? palette.gold : palette.line, borderWidth: 1, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12 }}>
                      <PixelText color={rank <= 3 ? palette.gold : palette.cream} size={14}>{rank}. {getGame(e.game)?.title ?? e.game}</PixelText>
                      <PixelText bold color={palette.gold} size={15}>{e.score}</PixelText>
                    </View>
                  );
                })}
              </View>
            ) : null
          )}
        </View>
      )}
    </ConsolePage>
  );
}
