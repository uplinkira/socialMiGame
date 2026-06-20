// Reusable in-canvas juice: floating score pops, particle bursts, screen flash
// & shake. Runs entirely on the canvas (no React) so feedback is instant.
type Pop = { x: number; y: number; vy: number; text: string; color: string; life: number; max: number };
type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number };

export class Fx {
  private pops: Pop[] = [];
  private parts: Part[] = [];
  flashA = 0;
  flashColor = '#FFFFFF';
  shakeAmt = 0;

  pop(x: number, y: number, text: string, color: string) {
    this.pops.push({ x, y, vy: -26, text, color, life: 0.85, max: 0.85 });
  }
  burst(x: number, y: number, color: string, n = 8, spread = 70) {
    for (let i = 0; i < n; i++) {
      this.parts.push({ x, y, vx: (Math.random() - 0.5) * spread, vy: -Math.random() * spread - 12, life: 0.55, max: 0.55, color, size: Math.random() > 0.5 ? 2 : 1 });
    }
  }
  flash(color: string, a = 0.45) { this.flashA = Math.max(this.flashA, a); this.flashColor = color; }
  shake(a = 4) { this.shakeAmt = Math.max(this.shakeAmt, a); }

  update(dt: number) {
    for (const p of this.pops) { p.y += p.vy * dt; p.life -= dt; }
    this.pops = this.pops.filter((p) => p.life > 0);
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt; p.life -= dt; }
    this.parts = this.parts.filter((p) => p.life > 0);
    this.flashA = Math.max(0, this.flashA - dt * 2.2);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 22);
  }

  shakeXY(): [number, number] {
    if (this.shakeAmt <= 0) return [0, 0];
    return [(Math.random() - 0.5) * this.shakeAmt, (Math.random() - 0.5) * this.shakeAmt];
  }

  // particles drawn in world space (call between translate)
  drawParticles(ctx: CanvasRenderingContext2D) {
    for (const p of this.parts) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  // flash + score pops drawn in screen space (top layer)
  drawUi(ctx: CanvasRenderingContext2D, w: number, h: number) {
    if (this.flashA > 0) {
      ctx.globalAlpha = this.flashA;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    if (this.pops.length) {
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const p of this.pops) {
        ctx.globalAlpha = Math.min(1, p.life / p.max + 0.2);
        ctx.fillStyle = '#2A1316';
        ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }
  }
}
