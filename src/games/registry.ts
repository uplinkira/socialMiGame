import type { ScreenName } from '@/navigation/routes';
import { palette } from '@/theme/palette';

export type InputTrack = 'position' | 'gesture' | 'pose' | 'voice' | 'expression';
export type RenderKind = '3d' | 'pixel';

export type GameMeta = {
  id: string;
  route: ScreenName;
  title: string;
  subtitle: string;
  tracks: InputTrack[];
  players: string;
  durationSec: number;
  render: RenderKind;
  accent: string;
  scene: 'B' | 'C' | 'both';
  status: 'ready' | 'soon';
};

// 7 屏内游戏 (G1–G7) per 像素小游戏设计详案 v1.1
export const GAMES: GameMeta[] = [
  {
    id: 'catchFortune',
    route: 'game:catchFortune',
    title: '接财猫',
    subtitle: '体感接福袋金币',
    tracks: ['position'],
    players: '1人',
    durationSec: 60,
    render: 'pixel',
    accent: palette.gold,
    scene: 'both',
    status: 'ready',
  },
  {
    id: 'luckyRps',
    route: 'game:luckyRps',
    title: '猜拳招财',
    subtitle: '手势+语音 和猫猜拳',
    tracks: ['gesture', 'voice'],
    players: '1人',
    durationSec: 30,
    render: 'pixel',
    accent: palette.red,
    scene: 'both',
    status: 'ready',
  },
  {
    id: 'blowBubbles',
    route: 'game:blowBubbles',
    title: '吹吹乐',
    subtitle: '吹气放飞真泡泡',
    tracks: ['voice'],
    players: '1-2人',
    durationSec: 45,
    render: 'pixel',
    accent: palette.blue,
    scene: 'C',
    status: 'ready',
  },
  {
    id: 'luckyBeat',
    route: 'game:luckyBeat',
    title: '招财舞',
    subtitle: '体感挥臂跟节拍',
    tracks: ['pose'],
    players: '1-多人',
    durationSec: 75,
    render: 'pixel',
    accent: palette.purple,
    scene: 'C',
    status: 'ready',
  },
  {
    id: 'shoutBoom',
    route: 'game:shoutBoom',
    title: '大声招财',
    subtitle: '一起喊 冲招财值',
    tracks: ['voice'],
    players: '多人',
    durationSec: 30,
    render: 'pixel',
    accent: palette.gold,
    scene: 'both',
    status: 'ready',
  },
  {
    id: 'faceMatch',
    route: 'game:faceMatch',
    title: '做个鬼脸',
    subtitle: '表情模仿招财猫',
    tracks: ['expression'],
    players: '1人',
    durationSec: 40,
    render: 'pixel',
    accent: palette.green,
    scene: 'C',
    status: 'ready',
  },
  {
    id: 'pixelDiner',
    route: 'game:pixelDiner',
    title: '像素餐厅',
    subtitle: '体感经营招财小馆',
    tracks: ['position'],
    players: '1人',
    durationSec: 90,
    render: 'pixel',
    accent: palette.red,
    scene: 'B',
    status: 'ready',
  },
];

export function getGame(id: string): GameMeta | undefined {
  return GAMES.find((g) => g.id === id);
}
