import type { Gesture } from '@/input/types';

// G6 做个鬼脸: 会客咪 shows one of its 4 real LED faces, player mimics.
// Names & images match emoji_zhaoqimi (calm / happy / cool / hmm) — no 嘟嘴.
export type Expr = 'happy' | 'calm' | 'cool' | 'hmm';
export const EXPRS: Expr[] = ['happy', 'calm', 'cool', 'hmm'];

export const EXPR_CN: Record<Expr, string> = { happy: '开心', calm: '平静', cool: '得意', hmm: '疑惑' };

export const isExpr = (g: Gesture): g is Expr => (EXPRS as string[]).includes(g);

export function randomExpr(prev?: Expr): Expr {
  let e = EXPRS[Math.floor(Math.random() * EXPRS.length)];
  if (prev && e === prev) e = EXPRS[(EXPRS.indexOf(e) + 1) % EXPRS.length];
  return e;
}
