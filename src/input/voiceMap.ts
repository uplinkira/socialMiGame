import { useEffect } from 'react';
import { voiceBus } from './voiceBus';
import { inputBus } from './bus';
import type { Gesture } from './types';
import { useStore } from '@/state/store';
import { GAMES } from '@/games/registry';
import type { ScreenName } from '@/navigation/routes';

// keyword (substring) → in-game gesture. Lets voice operate the games.
const GESTURE_WORDS: [string[], Gesture][] = [
  [['石头', '锤子'], 'rock'],
  [['布', '手掌', '巴掌'], 'paper'],
  [['剪刀', '剪子'], 'scissors'],
  [['上菜', '拿菜', '确定', '确认', '选这个', '摇骰子', '骰子', '摇一摇'], 'confirm'],
  [['左手', '举左'], 'armL'],
  [['右手', '举右'], 'armR'],
  [['双手', '举双', '万岁'], 'armBoth'],
  [['开心', '笑一个', '微笑'], 'happy'],
  [['平静', '淡定'], 'calm'],
  [['得意', '坏笑', '酷'], 'cool'],
  [['疑惑', '皱眉', '嗯'], 'hmm'],
];

export function useVoiceGestures() {
  useEffect(() => voiceBus.subscribe((t) => {
    for (const [words, g] of GESTURE_WORDS) {
      if (words.some((w) => t.includes(w))) { inputBus.emitGesture(g); return; }
    }
  }), []);
}

// keyword → navigation. Game names jump straight to the game.
const NAV_WORDS: [string[], ScreenName][] = [
  [['游戏厅', '开始游戏', '进入游戏', '选游戏'], 'hub'],
  [['排行榜', '排行', '榜单'], 'leaderboard'],
  [['设置'], 'settings'],
  [['调试'], 'dev'],
  [['桌游', '搭子'], 'tabletop'],
  [['点单', '点菜'], 'ordering'],
];

export function useVoiceNav() {
  useEffect(() => voiceBus.subscribe((t) => {
    const st = useStore.getState();
    if (['返回', '后退', '退出', '回去'].some((w) => t.includes(w))) { st.goBack(); return; }
    if (['首页', '主页', '回家'].some((w) => t.includes(w))) { st.navigate('home'); return; }
    for (const g of GAMES) { if (t.includes(g.title)) { st.navigate(g.route); return; } }
    for (const [words, route] of NAV_WORDS) { if (words.some((w) => t.includes(w))) { st.navigate(route); return; } }
  }), []);
}
