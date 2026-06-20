import { useMemo } from 'react';
import { outputBus } from './bus';

export function useOutput() {
  return useMemo(
    () => ({
      bubble: (count = 6, scent?: string) => outputBus.emit({ kind: 'bubble', count, scent }),
      scent: (scent?: string) => outputBus.emit({ kind: 'scent', scent }),
      servo: (move: 'wave' | 'shake' = 'wave') => outputBus.emit({ kind: 'servo', move }),
      reward: (title: string, sub?: string) => outputBus.emit({ kind: 'reward', title, sub }),
      sound: (name: string) => outputBus.emit({ kind: 'sound', name }),
      shake: () => outputBus.emit({ kind: 'shake' }),
    }),
    []
  );
}
