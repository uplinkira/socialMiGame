// 2D pixel-art kit. Sprites are string-art (1 char = 1 pixel cell); items are
// drawn with chunky fillRects on a low-res canvas (nearest-neighbor scaled),
// which is what gives the authentic pixel-game look.

export const PAL: Record<string, string> = {
  K: '#2A1316', // outline ink (warm)
  G: '#F5C542', // gold
  g: '#D89A2A', // gold deep
  Y: '#FFE49A', // gold light / shine
  R: '#E23B2E', // 中国红
  r: '#A81F1B', // red deep
  W: '#FFFFFF',
  C: '#FFF4DE', // cream
  P: '#F58FA0', // blush pink
  D: '#5A4450', // cloud
  d: '#3A2A33', // cloud dark
  o: '#9A6E1E', // dark gold edge
};

export type Sprite = string[];

// 招财猫 head, 14 wide x 13 tall.
export const CAT: Sprite = [
  '..K........K..',
  '.KGK......KGK.',
  '.KGGK....KGGK.',
  'KGGGGGGGGGGGGK',
  'KGGGGGGGGGGGGK',
  'KGKKGGGGGGKKGK',
  'KGGGGGGGGGGGGK',
  'KGGKGGGGGGKGGK',
  'KGPGGGGGGGGPGK',
  'KGGGGGRRGGGGGK',
  '.KGGGGGGGGGGK.',
  '..KKGGGGGGKK..',
  '....KKKKKK....',
];

// happy variant (eyes ^)
export const CAT_HAPPY: Sprite = [
  '..K........K..',
  '.KGK......KGK.',
  '.KGGK....KGGK.',
  'KGGGGGGGGGGGGK',
  'KGGGGGGGGGGGGK',
  'KGKGKGGKGKGGGK',
  'KGGGGGGGGGGGGK',
  'KGGGGGGGGGGGGK',
  'KGPGGGGGGGGPGK',
  'KGGGGRWWRGGGGK',
  '.KGGGGGGGGGGK.',
  '..KKGGGGGGKK..',
  '....KKKKKK....',
];

// 石头 / 布 / 剪刀 pixel hand icons (C = hand cream)
export const HAND_ROCK: Sprite = [
  '....CCCCCCCC....',
  '..CCCCCCCCCCCC..',
  '.CCCCCCCCCCCCCC.',
  'CCCCCCCCCCCCCCCC',
  'CCCCCCCCCCCCCCCC',
  'CCCKCCCKCCCKCCCC',
  'CCCCCCCCCCCCCCCC',
  'CCCCCCCCCCCCCCCC',
  '.CCCCCCCCCCCCCC.',
  '..CCCCCCCCCCCC..',
  '....CCCCCCCC....',
];
export const HAND_PAPER: Sprite = [
  '.C..C..C..C.....',
  '.C..C..C..C.....',
  '.C..C..C..C...C.',
  'CCCCCCCCCCCCCCC.',
  'CCCCCCCCCCCCCCCC',
  'CCCCCCCCCCCCCCCC',
  'CCCCCCCCCCCCCCCC',
  '.CCCCCCCCCCCCCC.',
  '..CCCCCCCCCCCC..',
];
export const HAND_SCISSORS: Sprite = [
  'CC..........CC..',
  'CC..........CC..',
  '.CC........CC...',
  '.CC........CC...',
  '..CC......CC....',
  '..CCC....CCC....',
  '...CCCCCCCC.....',
  '....CCCCCC......',
  '.....CCCC.......',
  '.....CCCC.......',
];

export function drawSprite(ctx: CanvasRenderingContext2D, sp: Sprite, ox: number, oy: number, scale = 1) {
  for (let r = 0; r < sp.length; r++) {
    const row = sp[r];
    for (let c = 0; c < row.length; c++) {
      const col = PAL[row[c]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + c * scale, oy + r * scale, scale, scale);
    }
  }
}

export const px = (ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

// Crisp pixel circle (filled, optional outline) — for bubbles / balloons.
export function drawCircle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string, outline?: string) {
  const r2 = r * r;
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(Math.max(0, r2 - y * y)));
    if (w <= 0) continue;
    px(ctx, fill, cx - w, cy + y, w * 2, 1);
  }
  if (outline) {
    for (let a = 0; a < 360; a += 12) {
      const rad = (a * Math.PI) / 180;
      px(ctx, outline, Math.round(cx + Math.cos(rad) * r), Math.round(cy + Math.sin(rad) * r), 1, 1);
    }
  }
}

// Small gold star/福 target ~9x9
export function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, color = PAL.G) {
  px(ctx, PAL.K, cx - 1, cy - 4, 2, 9);
  px(ctx, PAL.K, cx - 4, cy - 1, 9, 2);
  px(ctx, color, cx - 1, cy - 3, 2, 7);
  px(ctx, color, cx - 3, cy - 1, 7, 2);
  px(ctx, PAL.Y, cx, cy - 1, 1, 1);
}

// 元宝 (gold ingot) ~ 14x10, centered at (cx,cy)
export function drawIngot(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const x = Math.round(cx) - 7;
  const y = Math.round(cy) - 5;
  px(ctx, PAL.K, x + 3, y, 8, 4); // top bump outline
  px(ctx, PAL.G, x + 4, y + 1, 6, 2);
  px(ctx, PAL.K, x, y + 4, 14, 6); // body outline
  px(ctx, PAL.g, x + 1, y + 5, 12, 4);
  px(ctx, PAL.G, x + 1, y + 5, 12, 2);
  px(ctx, PAL.Y, x + 2, y + 5, 5, 1); // shine
}

// 福袋 (red lucky bag) ~ 12x12
export function drawFubag(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const x = Math.round(cx) - 6;
  const y = Math.round(cy) - 6;
  px(ctx, PAL.g, x + 4, y, 4, 2); // tie
  px(ctx, PAL.K, x + 1, y + 2, 10, 10); // body outline
  px(ctx, PAL.R, x + 2, y + 3, 8, 8);
  px(ctx, PAL.r, x + 2, y + 8, 8, 3); // shadow
  px(ctx, PAL.Y, x + 4, y + 4, 4, 4); // 福 glyph stub
  px(ctx, PAL.R, x + 5, y + 5, 2, 2);
}

// 乌云 (bad cloud) ~ 16x9
export function drawCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const x = Math.round(cx) - 8;
  const y = Math.round(cy) - 4;
  px(ctx, PAL.d, x + 3, y, 10, 4);
  px(ctx, PAL.D, x, y + 3, 16, 5);
  px(ctx, PAL.d, x, y + 6, 16, 2);
  px(ctx, PAL.K, x + 2, y + 2, 2, 2); // grumpy eyes
  px(ctx, PAL.K, x + 11, y + 2, 2, 2);
}

// 金箩筐 / basket (open bowl), width w centered at (cx, topY)
export function drawBasket(ctx: CanvasRenderingContext2D, cx: number, topY: number, w: number) {
  const x = Math.round(cx - w / 2);
  const y = Math.round(topY);
  px(ctx, PAL.R, x, y, w, 2); // red rim
  px(ctx, PAL.K, x, y + 2, w, 1);
  px(ctx, PAL.g, x + 1, y + 3, w - 2, 6);
  px(ctx, PAL.G, x + 1, y + 3, w - 2, 2);
  // weave lines
  for (let i = 4; i < w - 2; i += 4) px(ctx, PAL.o, x + i, y + 3, 1, 6);
  px(ctx, PAL.K, x + 1, y + 9, w - 2, 1);
}
