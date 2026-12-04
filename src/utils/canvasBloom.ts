/**
 * Fast cross-browser dual-pass phosphor bloom helper for dark code-art canvases.
 * Renders crisp code characters onto the primary HiDPI canvas, downscales onto
 * a small offscreen canvas, and composites back additively ('lighter') so bright
 * glyphs radiate velvety light without expensive per-glyph shadowBlur calls.
 */
export interface BloomPass {
  apply: (
    ctx: CanvasRenderingContext2D,
    srcCanvas: HTMLCanvasElement,
    width: number,
    height: number,
    intensity?: number
  ) => void;
}

export function createBloomPass(scale = 0.28): BloomPass {
  const offscreen = document.createElement('canvas');
  const offCtx = offscreen.getContext('2d');

  return {
    apply(ctx, srcCanvas, width, height, intensity = 0.72) {
      if (!offCtx || width <= 0 || height <= 0) return;

      const bw = Math.max(2, Math.floor(width * scale));
      const bh = Math.max(2, Math.floor(height * scale));
      if (offscreen.width !== bw || offscreen.height !== bh) {
        offscreen.width = bw;
        offscreen.height = bh;
      }

      offCtx.clearRect(0, 0, bw, bh);
      offCtx.drawImage(srcCanvas, 0, 0, bw, bh);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = intensity;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(offscreen, 0, 0, srcCanvas.width, srcCanvas.height);
      // Second softer wide halo pass
      ctx.globalAlpha = intensity * 0.45;
      ctx.drawImage(
        offscreen,
        -srcCanvas.width * 0.015,
        -srcCanvas.height * 0.015,
        srcCanvas.width * 1.03,
        srcCanvas.height * 1.03
      );
      ctx.restore();
    },
  };
}

/**
 * Helper to parse hex color to RGB tuple and interpolate smoothly.
 */
export function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * k);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * k);
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
  return `rgb(${r},${g},${b})`;
}
