import type { GlassVariant } from '../types';

export interface VariantMaterialDefaults {
  blur: number;
  refraction: number;
  dispersion: number;
  specular: number;
  magnification: number;
  tintRgb: [number, number, number];
  tintAlpha: number;
}

export const GLASS_VARIANT_DEFAULTS: Record<
  GlassVariant,
  VariantMaterialDefaults
> = {
  clear: {
    blur: 0.32,
    refraction: 1.05,
    dispersion: 0.45,
    specular: 0.1,
    magnification: 1.0,
    tintRgb: [1, 1, 1],
    tintAlpha: 0.05,
  },
  frosted: {
    blur: 1.15,
    refraction: 1.0,
    dispersion: 0.35,
    specular: 0.1,
    magnification: 1.0,
    tintRgb: [1, 1, 1],
    tintAlpha: 0.18,
  },
  tinted: {
    blur: 0.75,
    refraction: 1.05,
    dispersion: 0.4,
    specular: 0.1,
    magnification: 1.0,
    tintRgb: [0.22, 0.56, 1.0],
    tintAlpha: 0.26,
  },
  dark: {
    blur: 0.95,
    refraction: 1.05,
    dispersion: 0.35,
    specular: 0.1,
    magnification: 1.0,
    tintRgb: [0.06, 0.08, 0.12],
    tintAlpha: 0.38,
  },
};

export function parseCssColorToRgb(
  color?: string
): [number, number, number] | null {
  if (!color) return null;
  const trimmed = color.trim();

  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const num = parseInt(hex, 16);
    return [
      ((num >> 16) & 255) / 255,
      ((num >> 8) & 255) / 255,
      (num & 255) / 255,
    ];
  }

  const rgbMatch =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(trimmed);
  if (rgbMatch) {
    return [
      Math.min(255, Number(rgbMatch[1])) / 255,
      Math.min(255, Number(rgbMatch[2])) / 255,
      Math.min(255, Number(rgbMatch[3])) / 255,
    ];
  }

  return null;
}
