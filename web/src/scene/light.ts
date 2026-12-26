/** Colour between a and b (both #rrggbb) at t in 0..1. */
export function blend(a: string, b: string, t: number): string {
  const k = Math.min(1, Math.max(0, t || 0));
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * k).toString(16).padStart(2, '0')).join('')}`;
}

/** A surface from deep shade to full morning. Dawn starts part way, so that things keep their own colour. */
export const mix = (shade: string, morning: string, light: number): string => blend(shade, morning, 0.45 + 0.55 * light);
