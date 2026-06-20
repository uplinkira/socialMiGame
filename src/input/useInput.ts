import { useEffect, useSyncExternalStore } from 'react';
import { inputBus } from './bus';
import type { Gesture } from './types';

export function useInputSnapshot() {
  return useSyncExternalStore(inputBus.subscribe, inputBus.getSnapshot, inputBus.getSnapshot);
}

export function usePosition(): { x: number; y: number } {
  const s = useInputSnapshot();
  return { x: s.x, y: s.y };
}

export function useVoiceLevel(): number {
  return useInputSnapshot().voiceLevel;
}

export function useGesture(handler: (g: Gesture) => void) {
  useEffect(() => inputBus.subscribeGesture(handler), [handler]);
}
