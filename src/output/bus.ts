import type { OutputCommand, OutputKind } from './types';

// Reward cooldowns (ms) — PRD §7.1: 香氛/泡泡 有节制, avoid耗材浪费/空气负担.
const COOLDOWN: Partial<Record<OutputKind, number>> = {
  bubble: 1200,
  scent: 1500,
};

class OutputBus {
  private listeners = new Set<(c: OutputCommand) => void>();
  private lastAt: Partial<Record<OutputKind, number>> = {};

  subscribe(cb: (c: OutputCommand) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  emit(cmd: OutputCommand): void {
    const cd = COOLDOWN[cmd.kind];
    if (cd) {
      const now = Date.now();
      if (now - (this.lastAt[cmd.kind] ?? 0) < cd) return; // throttled
      this.lastAt[cmd.kind] = now;
    }
    this.listeners.forEach((l) => l(cmd));
  }
}

export const outputBus = new OutputBus();
