export function countDecimals(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const text = String(value);
  const expIdx = text.indexOf('e-');
  if (expIdx !== -1) {
    const base = text.slice(0, expIdx);
    const exp = Number(text.slice(expIdx + 2));
    const dot = base.indexOf('.');
    return (dot === -1 ? 0 : base.length - dot - 1) + exp;
  }
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

export function clampAndSnap(
  raw: number,
  min: number,
  max: number,
  step: number
): number {
  if (!Number.isFinite(raw) || max <= min) return min;
  const clamped = Math.min(max, Math.max(min, raw));
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const snapped = min + Math.round((clamped - min) / safeStep) * safeStep;
  const bounded = Math.min(max, Math.max(min, snapped));
  const precision = Math.min(
    10,
    Math.max(countDecimals(min), countDecimals(safeStep))
  );
  return Number(bounded.toFixed(precision));
}
