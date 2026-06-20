import { clamp, lerp } from '@/utils/math';
import { MENU } from './menu';

// G7 像素餐厅 (fetch & deliver): customers at seats want a dish (color). Carry a
// dish from its station to the matching customer. Tip scales with patience & combo.
export type Customer = { id: number; dish: number; patience: number; maxPatience: number };

export type DinerState = {
  trayX: number;
  carrying: number | null; // dish id on the tray
  nearCol: number | null;
  holdT: number;
  armed: boolean;
  customers: (Customer | null)[]; // SEATS slots
  score: number;
  combo: number;
  served: number;
  missed: number;
  timeLeft: number;
  duration: number;
  spawnIn: number;
  nextId: number;
  lastMilestone: number;
  status: 'playing' | 'over';
};

export type DinerEvent = { type: 'pick' | 'serve' | 'wrong' | 'leave' | 'milestone' | 'over'; dish?: number; seat?: number; tip?: number; perfect?: boolean; x?: number };

export const SEATS = 3;
export const STATION_X = [60, 120, 180]; // logical px (240 wide)
const SNAP = 22;
const HOLD = 0.3;

export function createDinerState(duration = 90): DinerState {
  return {
    trayX: 120, carrying: null, nearCol: null, holdT: 0, armed: true,
    customers: new Array(SEATS).fill(null),
    score: 0, combo: 0, served: 0, missed: 0,
    timeLeft: duration, duration, spawnIn: 0.5, nextId: 1, lastMilestone: 0, status: 'playing',
  };
}

function nearestCol(x: number): number | null {
  let best: number | null = null;
  let bd = SNAP;
  STATION_X.forEach((sx, i) => { const d = Math.abs(sx - x); if (d < bd) { bd = d; best = i; } });
  return best;
}

// pick up the station's dish, or deliver the carried dish to a matching customer
function performAt(s: DinerState, col: number): DinerEvent[] {
  s.armed = false; s.holdT = 0;
  const cust = s.customers[col];
  if (s.carrying !== null && cust && cust.dish === s.carrying) {
    const perfect = cust.patience / cust.maxPatience > 0.55;
    const base = Math.max(1, Math.round(MENU[s.carrying].price / 10));
    s.combo += 1;
    const tip = base * (perfect ? 2 : 1) * (s.combo >= 3 ? 2 : 1);
    s.score += tip; s.served += 1;
    const dish = s.carrying;
    s.customers[col] = null; s.carrying = null;
    return [{ type: 'serve', dish, seat: col, tip, perfect, x: STATION_X[col] }];
  }
  s.carrying = col; // pick / swap
  return [{ type: 'pick', dish: col, x: STATION_X[col] }];
}

// instant action (fist/confirm gesture) at the current column
export function actDiner(s: DinerState): DinerEvent[] {
  if (s.status === 'over' || s.nearCol === null || !s.armed) return [];
  return performAt(s, s.nearCol);
}

export function stepDiner(s: DinerState, dt: number, targetX01: number): DinerEvent[] {
  if (s.status === 'over') return [];
  const ev: DinerEvent[] = [];
  const elapsed = s.duration - s.timeLeft;

  s.trayX = lerp(s.trayX, clamp(targetX01 * 240, 14, 226), clamp(dt * 20, 0, 1));

  const col = nearestCol(s.trayX);
  s.nearCol = col;
  if (col === null) { s.armed = true; s.holdT = 0; }
  else {
    s.holdT += dt;
    if (s.armed && s.holdT >= HOLD) ev.push(...performAt(s, col)); // dwell (mouse/keyboard)
  }

  // patience
  for (let i = 0; i < SEATS; i++) {
    const c = s.customers[i];
    if (!c) continue;
    c.patience -= dt;
    if (c.patience <= 0) { s.customers[i] = null; s.combo = 0; s.missed += 1; ev.push({ type: 'leave', x: STATION_X[i] }); }
  }

  // spawn
  s.spawnIn -= dt;
  const free = s.customers.findIndex((c) => c === null);
  if (s.spawnIn <= 0 && free >= 0) {
    const pat = Math.max(6, 13 - elapsed * 0.05);
    s.customers[free] = { id: s.nextId++, dish: Math.floor(Math.random() * 3), patience: pat, maxPatience: pat };
    s.spawnIn = Math.max(1.0, 2.4 - elapsed * 0.015);
  }

  if (s.score - s.lastMilestone >= 12) { s.lastMilestone = Math.floor(s.score / 12) * 12; ev.push({ type: 'milestone' }); }

  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.timeLeft <= 0) { s.status = 'over'; ev.push({ type: 'over' }); }
  return ev;
}
