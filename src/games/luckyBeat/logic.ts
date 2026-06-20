import { makeRng } from '@/games/engine/rng';

// G4 招财舞: scrolling notes; player does arm poses (armL/armR/armBoth) on the beat.
export type Lane = 'L' | 'R' | 'B';
export type Note = { id: number; time: number; lane: Lane; judged: boolean };
export type Judgement = 'perfect' | 'good' | 'miss';

export type BeatState = {
  songTime: number;
  notes: Note[];
  score: number;
  combo: number;
  maxCombo: number;
  perfect: number;
  good: number;
  miss: number;
  total: number;
  duration: number;
  fever: number; // 0..1
  status: 'playing' | 'over';
};

export const feverActive = (s: BeatState) => s.fever >= 0.8;

export const LANES: Lane[] = ['L', 'B', 'R'];
const PERFECT = 0.13;
const GOOD = 0.3;
const LEAD = 2.2; // seconds notes are visible before judge line

export function makeChart(duration: number, seed = 7): Note[] {
  const rng = makeRng(seed);
  const notes: Note[] = [];
  let t = 1.6;
  let id = 1;
  while (t < duration - 1) {
    const lane = LANES[Math.floor(rng() * 3) % 3];
    notes.push({ id: id++, time: t, lane, judged: false });
    t += 0.55 + rng() * 0.5;
  }
  return notes;
}

export function createBeatState(duration = 40): BeatState {
  const notes = makeChart(duration);
  return {
    songTime: 0, notes, score: 0, combo: 0, maxCombo: 0,
    perfect: 0, good: 0, miss: 0, total: notes.length, duration, fever: 0, status: 'playing',
  };
}

export const noteScreenY = (note: Note, songTime: number, judgeY = 0, topY = 7) =>
  judgeY + ((note.time - songTime) / LEAD) * (topY - judgeY);

export const isVisible = (note: Note, songTime: number) =>
  note.time - songTime < LEAD + 0.3 && note.time - songTime > -0.5;

// auto-miss notes that slipped past
export function stepBeat(s: BeatState, dt: number): number {
  if (s.status === 'over') return 0;
  s.songTime += dt;
  s.fever = Math.max(0, s.fever - dt * 0.05); // drains slowly
  let missed = 0;
  for (const n of s.notes) {
    if (!n.judged && n.time < s.songTime - GOOD) {
      n.judged = true;
      s.miss += 1;
      s.combo = 0;
      s.fever = Math.max(0, s.fever - 0.12); // miss cools fever
      missed++;
    }
  }
  if (s.songTime >= s.duration) s.status = 'over';
  return missed;
}

export function judgeBeat(s: BeatState, lane: Lane): Judgement | null {
  let best: Note | null = null;
  let bestDt = Infinity;
  for (const n of s.notes) {
    if (n.judged || n.lane !== lane) continue;
    const d = Math.abs(n.time - s.songTime);
    if (d < bestDt) { bestDt = d; best = n; }
  }
  if (!best || bestDt > GOOD) return null;
  best.judged = true;
  const j: Judgement = bestDt <= PERFECT ? 'perfect' : 'good';
  const mult = feverActive(s) ? 2 : 1;
  if (j === 'perfect') { s.perfect++; s.score += 100 * mult; } else { s.good++; s.score += 60 * mult; }
  s.combo++;
  s.maxCombo = Math.max(s.maxCombo, s.combo);
  s.fever = Math.min(1, s.fever + (j === 'perfect' ? 0.1 : 0.06));
  return j;
}

export const beatGrade = (s: BeatState): string => {
  const acc = s.total ? (s.perfect + s.good * 0.6) / s.total : 0;
  return acc >= 0.9 ? 'S' : acc >= 0.75 ? 'A' : acc >= 0.55 ? 'B' : 'C';
};
