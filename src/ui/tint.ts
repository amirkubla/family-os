/**
 * solidTint — an OPAQUE colour that looks like `color` at `alphaHex` opacity
 * painted over `base` (the page background by default).
 *
 * Why: on Android, a view with `elevation` (our SHADOW tokens) draws its shadow
 * beneath its whole area. If the view's background is translucent
 * (`accent + "14"`), the shadow shows through as a grey frame around the
 * content. Pre-blending to a solid colour keeps the exact same look on web and
 * iOS while fixing Android. Use it for any card surface that also has a shadow.
 *
 *   solidTint("#6C63FF", "14")  // ≈ the old `"#6C63FF" + "14"` over C.bg
 */

import { C } from "./tokens";

function parseHex(hex: string): [number, number, number] | null {
  const h = hex.trim().replace(/^#/, "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

export function solidTint(color: string, alphaHex: string, base: string = C.bg): string {
  const fg = parseHex(color);
  const bg = parseHex(base);
  if (!fg || !bg) return color + alphaHex; // unknown format — keep old behaviour
  const a = parseInt(alphaHex, 16) / 255;
  const mix = fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));
  return "#" + mix.map((c) => c.toString(16).padStart(2, "0")).join("");
}
