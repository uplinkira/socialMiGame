import { clamp } from '@/utils/math';
import type { Gesture, InputSnapshot } from './types';

// Singleton input bus. All input sources write here; hooks read from here.
class InputBus {
  private snap: InputSnapshot = { x: 0.5, y: 0.5, voiceLevel: 0, present: false, v: 0 };
  private stateListeners = new Set<() => void>();
  private gestureListeners = new Set<(g: Gesture) => void>();

  getSnapshot = (): InputSnapshot => this.snap;

  subscribe = (cb: () => void): (() => void) => {
    this.stateListeners.add(cb);
    return () => this.stateListeners.delete(cb);
  };

  subscribeGesture(cb: (g: Gesture) => void): () => void {
    this.gestureListeners.add(cb);
    return () => this.gestureListeners.delete(cb);
  }

  private bump(patch: Partial<InputSnapshot>) {
    this.snap = { ...this.snap, ...patch, v: this.snap.v + 1 };
    this.stateListeners.forEach((l) => l());
  }

  setAxis(x?: number, y?: number) {
    this.bump({
      ...(x !== undefined ? { x: clamp(x, 0, 1) } : {}),
      ...(y !== undefined ? { y: clamp(y, 0, 1) } : {}),
    });
  }

  nudgeX(dx: number) {
    this.bump({ x: clamp(this.snap.x + dx, 0, 1) });
  }

  setVoiceLevel(v: number) {
    this.bump({ voiceLevel: clamp(v, 0, 1) });
  }

  setPresence(present: boolean) {
    if (this.snap.present !== present) this.bump({ present });
  }

  emitGesture(g: Gesture) {
    this.gestureListeners.forEach((l) => l(g));
  }
}

export const inputBus = new InputBus();
