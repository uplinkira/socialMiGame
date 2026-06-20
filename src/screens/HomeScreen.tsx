import React from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { CatScreen } from '@/components/cat/CatScreen';
import { ConsolePage } from '@/components/common/ConsolePage';
import { DwellButton } from '@/components/common/DwellButton';
import { useCameraMode } from '@/input/cameraMode';
import { useStore } from '@/state/store';
import { APP_NAME, APP_VERSION } from '@/config/constants';

function NavBtn({ label, onPress, primary, flex }: { label: string; onPress: () => void; primary?: boolean; flex?: boolean }) {
  return (
    <DwellButton
      onSelect={onPress}
      style={{ flex: flex ? 1 : undefined, backgroundColor: primary ? palette.gold : palette.panelLight, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: primary ? 18 : 12, paddingHorizontal: 18, alignItems: 'center', overflow: 'hidden' }}
      focusStyle={{ borderColor: palette.white }}
    >
      <PixelText bold color={primary ? palette.ink : palette.cream} size={primary ? 22 : 15}>{label}</PixelText>
    </DwellButton>
  );
}

export function HomeScreen() {
  const navigate = useStore((s) => s.navigate);
  useCameraMode('menu');

  return (
    <ConsolePage title="会客咪 游戏机" back={false} right={<PixelText color={palette.muted} size={12}>{APP_VERSION}</PixelText>}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 28 }}>
        <View style={{ flex: 5, alignItems: 'center', gap: 10 }}>
          <CatScreen width={380} mood="happy" style={{ borderWidth: 3 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.green }} />
            <PixelText color={palette.muted} size={13}>会客咪 · 在线</PixelText>
          </View>
        </View>
        <View style={{ flex: 5, gap: 16, justifyContent: 'center' }}>
          <PixelText bold color={palette.gold} size={48}>{APP_NAME}</PixelText>
          <PixelText color={palette.muted} size={14}>体感 · 语音 · 无障碍像素游戏机</PixelText>
          <NavBtn label="进入游戏厅" onPress={() => navigate('hub')} primary />
          <PixelText color={palette.muted} size={12}>挥手停留 / 握拳 · 或说"进入游戏厅" · 或点击</PixelText>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <NavBtn label="排行榜" onPress={() => navigate('leaderboard')} flex />
            <NavBtn label="调试" onPress={() => navigate('dev')} flex />
            <NavBtn label="设置" onPress={() => navigate('settings')} flex />
          </View>
        </View>
      </View>
    </ConsolePage>
  );
}
