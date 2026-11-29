// Relative educational light model. These functions do not convert guide numbers
// or watt-seconds into calibrated subject exposure.
export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const evToFactor = ev => 2 ** clamp(Number(ev) || 0, -20, 20);
export function inverseSquare(distance) {
  const d = Math.max(0.08, Number(distance) || 0.08);
  return 1 / (d * d);
}
export function shutterSeconds(shutter = 160) {
  if (typeof shutter === 'string' && shutter.includes('/')) {
    const [n, d] = shutter.split('/').map(Number);
    return Number.isFinite(n / d) && n / d > 0 ? n / d : 1 / 160;
  }
  const value = Number(shutter);
  if (!Number.isFinite(value) || value <= 0) return 1 / 160;
  return value >= 1 ? 1 / value : value;
}
export function flashExposure(camera = {}) {
  const iso = Math.max(1, Number(camera.iso) || 100);
  const f = Math.max(0.7, Number(camera.aperture) || 5.6);
  return iso / 100 * (5.6 / f) ** 2;
}
export function ambientExposure(camera = {}) {
  return flashExposure(camera) * shutterSeconds(camera.shutter) * 160;
}
export function beamFactor(cosine, fullAngle = 70, modifier = 'bare', gridded = false) {
  if (modifier === 'softbox' && !gridded) return Math.max(0, cosine);
  const angle = clamp(Number(fullAngle) || 70, 4, 180) * Math.PI / 360;
  const outer = Math.cos(angle), inner = Math.cos(angle * 0.72);
  const t = clamp((cosine - outer) / Math.max(0.00001, inner - outer));
  return t * t * (3 - 2 * t) * (modifier === 'softbox' ? Math.max(0, cosine) : 1);
}
export function hexToLinear(hex = '#ffffff') {
  const valid = /^#[0-9a-f]{6}$/i.test(String(hex)) ? String(hex) : '#ffffff';
  return [1, 3, 5].map(i => {
    const c = parseInt(valid.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}
export function relativeIrradiance({ev = 0, distance = 1, incidence = 1, beam = 1} = {}) {
  return evToFactor(ev) * inverseSquare(distance) * Math.max(0, incidence) * Math.max(0, beam);
}
