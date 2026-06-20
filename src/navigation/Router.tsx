import React from 'react';
import { useStore } from '@/state/store';
import { HomeScreen } from '@/screens/HomeScreen';
import { GameHubScreen } from '@/screens/GameHubScreen';
import { DevPanelScreen } from '@/screens/DevPanelScreen';
import { LeaderboardScreen } from '@/screens/LeaderboardScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
// PlaceholderScreen retained in src/screens for future routes
import { TabletopBuddyScreen } from '@/screens/TabletopBuddyScreen';
import { OrderingScreen } from '@/screens/ordering/OrderingScreen';
import { CatchFortuneScreen } from '@/screens/games/CatchFortuneScreen';
import { LuckyRpsScreen } from '@/screens/games/LuckyRpsScreen';
import { BlowBubblesScreen } from '@/screens/games/BlowBubblesScreen';
import { LuckyBeatScreen } from '@/screens/games/LuckyBeatScreen';
import { ShoutBoomScreen } from '@/screens/games/ShoutBoomScreen';
import { FaceMatchScreen } from '@/screens/games/FaceMatchScreen';
import { PixelDinerScreen } from '@/screens/games/PixelDinerScreen';

export function Router() {
  const stack = useStore((s) => s.stack);
  const route = stack[stack.length - 1];

  switch (route.name) {
    case 'home':
      return <HomeScreen />;
    case 'hub':
      return <GameHubScreen />;
    case 'dev':
      return <DevPanelScreen />;
    case 'leaderboard':
      return <LeaderboardScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'tabletop':
      return <TabletopBuddyScreen />;
    case 'ordering':
      return <OrderingScreen />;
    case 'game:catchFortune':
      return <CatchFortuneScreen />;
    case 'game:luckyRps':
      return <LuckyRpsScreen />;
    case 'game:blowBubbles':
      return <BlowBubblesScreen />;
    case 'game:luckyBeat':
      return <LuckyBeatScreen />;
    case 'game:shoutBoom':
      return <ShoutBoomScreen />;
    case 'game:faceMatch':
      return <FaceMatchScreen />;
    case 'game:pixelDiner':
      return <PixelDinerScreen />;
    default:
      return <HomeScreen />;
  }
}
