import { clamp, lerp } from '@/utils/math';

// Pure game logic for G1 接财猫, in LOGICAL PIXEL coords (135 x 240, portrait).
// No rendering here (dev plan §5). Avatar/basket sit near the bottom.
export type ItemType = 'fu' | 'gold' | 'bad';
export type Item = { id: number; x: number; y: number; vy: number; type: ItemType };

export type CatchState = {
  basketX: number;
  items: Item[];
  score: number;
  combo: number;
  lives: number;
  timeLeft: number;
  duration: number;
  spawnIn: number;
  nextId: number;
  lastMilestone: number;
  status: 'playing' | 'over';
};

export const WORLD = {
  W: 240,
  H: 135,
  basketHalf: 19,
  basketW: 38,
  catchY: 112,
  floorY: 128,
  topY: -12,
};

export function createCatchState(duration = 60): CatchState {
  return {
    basketX: WORLD.W / 2,
    items: [],
    score: 0,
    combo: 0,
    lives: 3,
    timeLeft: duration,
    duration,
    spawnIn: 0.7,
    nextId: 1,
    lastMilestone: 0,
    status: 'playing',
  };
}

function spawn(s: CatchState, elapsed: number) {
  const badChance = elapsed > 20 ? 0.26 : 0.1;
  const r = Math.random();
  const type: ItemType = r < badChance ? 'bad' : r < badChance + 0.24 ? 'gold' : 'fu';
  const speedMul = 1 + elapsed / 55;
  s.items.push({
    id: s.nextId++,
    x: 16 + Math.random() * (WORLD.W - 32),
    y: WORLD.topY,
    vy: (46 + Math.random() * 16) * speedMul,
    type,
  });
}

export type CatchEvt = { type: 'good' | 'gold' | 'bad' | 'milestone' | 'over'; x?: number; y?: number; gain?: number };

// `targetX01` is 0..1 体感位置 from the input bus.
export function stepCatch(s: CatchState, dt: number, targetX01: number): CatchEvt[] {
  if (s.status === 'over') return [];
  const events: CatchEvt[] = [];
  const elapsed = s.duration - s.timeLeft;

  const targetX = WORLD.basketHalf + targetX01 * (WORLD.W - WORLD.basketHalf * 2);
  s.basketX = lerp(s.basketX, targetX, clamp(dt * 20, 0, 1)); // snappy follow

  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    spawn(s, elapsed);
    s.spawnIn = Math.max(0.5, 1.1 - elapsed * 0.012);
  }

  for (const it of s.items) it.y += it.vy * dt;

  s.items = s.items.filter((it) => {
    if (it.y >= WORLD.catchY) {
      if (Math.abs(it.x - s.basketX) <= WORLD.basketHalf) {
        if (it.type === 'bad') {
          s.lives -= 1; s.combo = 0; events.push({ type: 'bad', x: it.x, y: it.y });
        } else {
          const base = it.type === 'gold' ? 3 : 1;
          s.combo += 1;
          const gain = base * (s.combo >= 4 ? 2 : 1);
          s.score += gain;
          events.push({ type: it.type === 'gold' ? 'gold' : 'good', x: it.x, y: WORLD.catchY - 6, gain });
        }
        return false;
      }
      if (it.y >= WORLD.floorY) {
        if (it.type !== 'bad') s.combo = 0;
        return false;
      }
    }
    return true;
  });

  if (s.score - s.lastMilestone >= 10) {
    s.lastMilestone = Math.floor(s.score / 10) * 10;
    events.push({ type: 'milestone' });
  }

  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.timeLeft <= 0 || s.lives <= 0) {
    s.status = 'over';
    events.push({ type: 'over' });
  }
  return events;
}
