import { useEffect, useState } from 'react';

export type ProceduralBackdropPreset = 'horizon' | 'aurora' | 'grid';

const backdropCache = new Map<string, Promise<string>>();

export function useProceduralBackdrop(preset: ProceduralBackdropPreset | null): string {
  const [backdrop, setBackdrop] = useState<{ preset: ProceduralBackdropPreset; url: string }>();

  useEffect(() => {
    if (!preset) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void createProceduralBackdropUrl(preset).then((url) => {
        if (!cancelled) setBackdrop({ preset, url });
      });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [preset]);

  return backdrop?.preset === preset ? backdrop.url : '';
}

/**
 * Generates and caches a tall vertical procedural wallpaper URL from an
 * offscreen canvas so scrolling reveals distinct stars, horizon, trees, waves,
 * and grid lines passing behind fixed Fluid Glass components.
 */
function createProceduralBackdropUrl(
  preset: ProceduralBackdropPreset,
  width = 1440,
  height = 2400
): Promise<string> {
  const cacheKey = `${preset}:${width}x${height}`;
  const cached = backdropCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve('');

  if (preset === 'horizon') {
    const horizonY = height * 0.42;

    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#05091a');
    sky.addColorStop(0.45, '#13274f');
    sky.addColorStop(0.8, '#3f6ca1');
    sky.addColorStop(1, '#d3e5f8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    const water = ctx.createLinearGradient(0, horizonY, 0, height);
    water.addColorStop(0, '#bfd8f2');
    water.addColorStop(0.28, '#2d5285');
    water.addColorStop(0.65, '#0f1f42');
    water.addColorStop(1, '#05091a');
    ctx.fillStyle = water;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Stars & moon in upper sky
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 240; i++) {
      const sx = (i * 419) % width;
      const sy = (i * 271) % (horizonY * 0.85);
      const r = i % 7 === 0 ? 2.0 : 1.0;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing moon near upper left
    const moonGrad = ctx.createRadialGradient(
      width * 0.25,
      height * 0.16,
      10,
      width * 0.25,
      height * 0.16,
      95
    );
    moonGrad.addColorStop(0, 'rgba(255, 252, 235, 0.98)');
    moonGrad.addColorStop(0.35, 'rgba(210, 230, 255, 0.55)');
    moonGrad.addColorStop(1, 'rgba(210, 230, 255, 0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(width * 0.25, height * 0.16, 95, 0, Math.PI * 2);
    ctx.fill();

    // Horizon land strip
    const landGrad = ctx.createLinearGradient(
      0,
      horizonY - 14,
      0,
      horizonY + 16
    );
    landGrad.addColorStop(0, '#5a3214');
    landGrad.addColorStop(0.5, '#82471d');
    landGrad.addColorStop(1, '#3a1f0c');
    ctx.fillStyle = landGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY - 16);
    ctx.quadraticCurveTo(width * 0.5, horizonY - 2, width, horizonY - 16);
    ctx.lineTo(width, horizonY + 16);
    ctx.quadraticCurveTo(width * 0.5, horizonY + 6, 0, horizonY + 16);
    ctx.closePath();
    ctx.fill();

    // Tree & water reflection centered horizontally
    const drawTree = (flip: boolean) => {
      ctx.save();
      ctx.translate(width * 0.5, horizonY);
      if (flip) {
        ctx.scale(1, -0.95);
        ctx.globalAlpha = 0.55;
      }
      ctx.fillStyle = '#4f2710';
      ctx.fillRect(-9, -95, 18, 95);
      const puffs: Array<[number, number, number]> = [
        [0, -145, 62],
        [-46, -118, 48],
        [46, -118, 48],
        [-24, -168, 44],
        [26, -165, 42],
      ];
      ctx.fillStyle = '#85401b';
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawTree(false);
    drawTree(true);

    // Water reflection ripples & crisp horizontal lines in lower half
    for (let y = horizonY + 160; y < height; y += 44) {
      ctx.strokeStyle =
        y % 88 === 0
          ? 'rgba(255, 255, 255, 0.28)'
          : 'rgba(140, 210, 255, 0.22)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 28) {
        const wave = Math.sin(x * 0.008 + y * 0.02) * 8;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  } else if (preset === 'aurora') {
    const base = ctx.createLinearGradient(0, 0, 0, height);
    base.addColorStop(0, '#070b1e');
    base.addColorStop(0.35, '#13244f');
    base.addColorStop(0.7, '#271248');
    base.addColorStop(1, '#090d20');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    const blobs: Array<[number, number, number, string, string]> = [
      [width * 0.24, height * 0.16, 460, 'rgba(0, 212, 255, 0.72)', 'rgba(0, 212, 255, 0)'],
      [width * 0.76, height * 0.3, 500, 'rgba(255, 92, 168, 0.68)', 'rgba(255, 92, 168, 0)'],
      [width * 0.45, height * 0.5, 520, 'rgba(94, 242, 180, 0.58)', 'rgba(94, 242, 180, 0)'],
      [width * 0.78, height * 0.7, 480, 'rgba(255, 184, 77, 0.62)', 'rgba(255, 184, 77, 0)'],
      [width * 0.28, height * 0.86, 460, 'rgba(139, 92, 246, 0.68)', 'rgba(139, 92, 246, 0)'],
    ];
    for (const [cx, cy, r, c0, c1] of blobs) {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.lineWidth = 3;
    for (let i = 0; i < 42; i++) {
      ctx.strokeStyle =
        i % 2 === 0
          ? 'rgba(255, 255, 255, 0.24)'
          : 'rgba(130, 220, 255, 0.26)';
      ctx.beginPath();
      const baseY = 60 + i * 56;
      for (let x = 0; x <= width; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.0045 + i * 0.4) * 36 +
          Math.cos(x * 0.009 - i * 0.2) * 16;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.5, '#1e1b4b');
    bg.addColorStop(1, '#0b132b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const orbs: Array<[number, number, number, string]> = [
      [width * 0.28, height * 0.16, 260, '#38bdf8'],
      [width * 0.68, height * 0.32, 270, '#f472b6'],
      [width * 0.44, height * 0.52, 280, '#fb923c'],
      [width * 0.72, height * 0.72, 250, '#34d399'],
      [width * 0.3, height * 0.88, 250, '#a78bfa'],
    ];
    for (const [cx, cy, r, color] of orbs) {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  const url = new Promise<string>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) backdropCache.delete(cacheKey);
      resolve(blob ? URL.createObjectURL(blob) : '');
    }, 'image/png');
  });
  backdropCache.set(cacheKey, url);
  return url;
}
