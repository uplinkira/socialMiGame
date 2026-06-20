import { clamp } from '@/utils/math';

// G5 大声招财: shout (voiceLevel) fills a 招财值 meter; full → BOOM (金币雨/烟花).
// Group play in real life = louder; here voiceLevel drives it.
export type ShoutState = {
  charge: number; // 0..1
  booms: number;
  peak: number;
  timeLeft: number;
  duration: number;
  status: 'playing' | 'over';
};

export type ShoutEvent = 'boom' | 'over';

const FILL = 0.85;
const DECAY = 0.28;
const QUIET = 0.12;

export function createShoutState(duration = 30): ShoutState {
  return { charge: 0, booms: 0, peak: 0, timeLeft: duration, duration, status: 'playing' };
}

export function stepShout(s: ShoutState, dt: number, voice: number): ShoutEvent[] {
  if (s.status === 'over') return [];
  const ev: ShoutEvent[] = [];

  if (voice > QUIET) s.charge += (voice - QUIET) * FILL * dt;
  else s.charge -= DECAY * dt;
  s.charge = clamp(s.charge, 0, 1);
  s.peak = Math.max(s.peak, s.charge);

  if (s.charge >= 1) {
    s.booms += 1;
    s.charge = 0.5;
    ev.push('boom');
  }

  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.timeLeft <= 0) {
    s.status = 'over';
    ev.push('over');
  }
  return ev;
}

export const shoutScore = (s: ShoutState) => s.booms * 10 + Math.round(s.peak * 5);
