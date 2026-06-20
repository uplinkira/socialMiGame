import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Route, ScreenName } from '@/navigation/routes';

export type DeployMode = 'B' | 'C'; // B端商用 / C端家庭

export type ScoreEntry = {
  game: string;
  name: string;
  score: number;
  at: number;
};

type AppState = {
  // --- navigation ---
  stack: Route[];
  navigate: (name: ScreenName, params?: Record<string, unknown>) => void;
  goBack: () => void;
  current: () => Route;

  // --- 会客 session (PRD 会客引擎, mock) ---
  funValue: number; // 趣味值 0-100
  setFunValue: (v: number) => void;
  mode: DeployMode;
  setMode: (m: DeployMode) => void;

  // --- settings ---
  soundOn: boolean;
  toggleSound: () => void;
  // camera is always-on; this is its status for the UI indicator
  camStatus: 'off' | 'loading' | 'on' | 'denied';
  setCamStatus: (s: 'off' | 'loading' | 'on' | 'denied') => void;
  voiceStatus: 'off' | 'on' | 'denied' | 'unsupported';
  setVoiceStatus: (s: 'off' | 'on' | 'denied' | 'unsupported') => void;

  // --- leaderboard (local, best-effort persisted) ---
  scores: ScoreEntry[];
  addScore: (e: Omit<ScoreEntry, 'at'>) => void;
  loadScores: () => Promise<void>;
  clearScores: () => void;
};

const STORAGE_KEY = 'socialmigame.scores.v1';

export const useStore = create<AppState>((set, get) => ({
  stack: [{ name: 'home' }],
  navigate: (name, params) =>
    set((s) => ({ stack: [...s.stack, { name, params }] })),
  goBack: () =>
    set((s) => ({ stack: s.stack.length > 1 ? s.stack.slice(0, -1) : s.stack })),
  current: () => {
    const s = get().stack;
    return s[s.length - 1];
  },

  funValue: 72,
  setFunValue: (v) => set({ funValue: Math.max(0, Math.min(100, v)) }),
  mode: 'C',
  setMode: (m) => set({ mode: m }),

  soundOn: true,
  toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
  camStatus: 'off',
  setCamStatus: (camStatus) => set({ camStatus }),
  voiceStatus: 'off',
  setVoiceStatus: (voiceStatus) => set({ voiceStatus }),

  scores: [],
  addScore: (e) => {
    const entry: ScoreEntry = { ...e, at: Date.now() };
    set((s) => ({
      scores: [...s.scores, entry].sort((a, b) => b.score - a.score).slice(0, 50),
    }));
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(get().scores)).catch(() => {});
  },
  loadScores: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) set({ scores: JSON.parse(raw) as ScoreEntry[] });
    } catch {
      // ignore — best effort
    }
  },
  clearScores: () => {
    set({ scores: [] });
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  },
}));
