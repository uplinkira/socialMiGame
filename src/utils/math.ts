export const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Exponential moving average smoother (used for jittery体感 input).
export class Ema {
  private value: number;
  constructor(private alpha = 0.25, initial = 0) {
    this.value = initial;
  }
  push(x: number): number {
    this.value = this.value + this.alpha * (x - this.value);
    return this.value;
  }
  get(): number {
    return this.value;
  }
  reset(v = 0): void {
    this.value = v;
  }
}
