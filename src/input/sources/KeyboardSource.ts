import { useEffect } from 'react';
import { Platform } from 'react-native';
import { inputBus } from '../bus';
import type { Gesture } from '../types';

// Web keyboard → input bus. Active only while a game wants it.
// Arrows / A,D : move x.  J=rock K=paper L=scissors  Space=confirm.
const GESTURE_KEYS: Record<string, Gesture> = {
  j: 'rock',
  k: 'paper',
  l: 'scissors',
  ' ': 'confirm',
  q: 'armL',
  e: 'armR',
  w: 'armBoth',
  s: 'squat',
};

export function useKeyboardSource(enabled = true) {
  useEffect(() => {
    if (!enabled || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const held = new Set<string>();
    let raf = 0;

    const tick = () => {
      const step = 0.04;
      if (held.has('arrowleft') || held.has('a')) inputBus.nudgeX(-step);
      if (held.has('arrowright') || held.has('d')) inputBus.nudgeX(step);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      held.add(k);
      const g = GESTURE_KEYS[k] ?? GESTURE_KEYS[e.key];
      if (g) inputBus.emitGesture(g);
    };
    const up = (e: KeyboardEvent) => held.delete(e.key.toLowerCase());

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [enabled]);
}
