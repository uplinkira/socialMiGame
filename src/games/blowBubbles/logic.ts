import { clamp } from '@/utils/math';

// G2 吹吹乐 in LOGICAL PIXEL coords (135x240). Blow (voice) grows a bubble at the
// cat's mouth (bottom); release launches it UP (y decreases) to pop targets.
export type Target = { id: number; x: number; y: number; r: number; vx: number };
export type Shot = { id: number; x: number; y: number; vy: number; r: number };

export type BlowState = {
  size: number;
  blowing: boolean;
  shots: Shot[];
  targets: Target[];
  score: number;
  combo: number;
  timeLeft: number;
  duration: number;
  spawnIn: number;
  nextId: number;
  lastMilestone: number;
  status: 'playing' | 'over';
};

export type BlowEvent = 'launch' | 'hit' | 'burst' | 'milestone' | 'over';

export const MOUTH = { x: 120, y: 108 };
const BLOW_ON = 0.16;
const BLOW_OFF = 0.07;
const BURST = 26;
const LAUNCH_MIN = 6;

export function createBlowState(duration = 45): BlowState {
  return { size: 0, blowing: false, shots: [], targets: [], score: 0, combo: 0, timeLeft: duration, duration, spawnIn: 0.4, nextId: 1, lastMilestone: 0, status: 'playing' };
}

function spawnTarget(s: BlowState) {
  const r = 4 + Math.random() * 5;
  s.targets.push({ id: s.nextId++, x: 20 + Math.random() * 200, y: 18 + Math.random() * 62, r, vx: (Math.random() * 2 - 1) * 14 });
}

export function stepBlow(s: BlowState, dt: number, voice: number): BlowEvent[] {
  if (s.status === 'over') return [];
  const ev: BlowEvent[] = [];

  if (voice > BLOW_ON) {
    s.blowing = true;
    s.size += dt * (7 + voice * 16);
    if (s.size > BURST) { s.size = 0; s.combo = 0; s.blowing = false; ev.push('burst'); }
  } else if (voice < BLOW_OFF) {
    if (s.blowing && s.size > LAUNCH_MIN) {
      s.shots.push({ id: s.nextId++, x: MOUTH.x + (Math.random() * 6 - 3), y: MOUTH.y, vy: 40 + s.size * 1.8, r: s.size });
      ev.push('launch');
    }
    s.blowing = false;
    s.size = 0;
  }

  s.spawnIn -= dt;
  if (s.spawnIn <= 0 && s.targets.length < 6) { spawnTarget(s); s.spawnIn = 1.1; }

  for (const t of s.targets) { t.x += t.vx * dt; if (t.x > 228 || t.x < 12) t.vx *= -1; }

  for (const shot of s.shots) shot.y -= shot.vy * dt;
  s.shots = s.shots.filter((shot) => {
    if (shot.y < -12) return false;
    for (const t of s.targets) {
      if (Math.hypot(shot.x - t.x, shot.y - t.y) < shot.r + t.r) {
        s.score += t.r < 6 ? 3 : 1;
        s.combo += 1;
        ev.push('hit');
        t.id = -1;
      }
    }
    return true;
  });
  s.targets = s.targets.filter((t) => t.id !== -1);

  if (s.score - s.lastMilestone >= 5) { s.lastMilestone = Math.floor(s.score / 5) * 5; ev.push('milestone'); }

  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.timeLeft <= 0) { s.status = 'over'; ev.push('over'); }
  s.size = clamp(s.size, 0, BURST);
  return ev;
}
