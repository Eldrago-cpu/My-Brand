export type SpotlightKind = 'heading' | 'control';
export type SpotlightTone = 'light' | 'dark';
export type SpotlightSurface = 'filled' | 'transparent';

export const SPOTLIGHT_SELECTOR =
  'h1, h2, h3, h4, button:not(:disabled), a[href], [role="button"], [role="tab"]';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface RelativePointer {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

export function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

export function parseRgbColor(cssColor: string): RgbColor | null {
  const match = cssColor
    .trim()
    .match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (!match) return null;

  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  let a = 1;
  if (match[4] !== undefined) {
    a = match[4].endsWith('%') ? Number(match[4].slice(0, -1)) / 100 : Number(match[4]);
  }
  if ([r, g, b, a].some((value) => Number.isNaN(value))) return null;
  return { r, g, b, a };
}

function channelToLinear(channel: number): number {
  const normalized = Math.max(0, Math.min(255, channel)) / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(color: RgbColor): number {
  return (
    0.2126 * channelToLinear(color.r) +
    0.7152 * channelToLinear(color.g) +
    0.0722 * channelToLinear(color.b)
  );
}

export function classifySpotlightSurface(cssBackgroundColor: string): {
  tone: SpotlightTone;
  surface: SpotlightSurface;
} {
  const parsed = parseRgbColor(cssBackgroundColor);
  if (!parsed || parsed.a < 0.08) {
    return { tone: 'light', surface: 'transparent' };
  }
  const luminance = getRelativeLuminance(parsed);
  return {
    tone: luminance < 0.34 ? 'dark' : 'light',
    surface: 'filled',
  };
}

export function getSpotlightKind(tagName: string): SpotlightKind {
  const upper = tagName.toUpperCase();
  if (upper === 'H1' || upper === 'H2' || upper === 'H3' || upper === 'H4') {
    return 'heading';
  }
  return 'control';
}

export function computeSpotlightRadius(
  width: number,
  height: number,
  kind: SpotlightKind,
): number {
  const diagonal = Math.hypot(Math.max(1, width), Math.max(1, height));
  if (kind === 'heading') {
    return Math.round(Math.max(125, Math.min(180, diagonal * 0.34)));
  }
  return Math.round(Math.max(115, Math.min(240, diagonal * 0.56)));
}

export function computeRelativePointer(
  clientX: number,
  clientY: number,
  rect: RectLike,
): RelativePointer {
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const halfW = Math.max(1, rect.width / 2);
  const halfH = Math.max(1, rect.height / 2);
  const nx = Math.max(-1, Math.min(1, (x - halfW) / halfW));
  const ny = Math.max(-1, Math.min(1, (y - halfH) / halfH));
  return { x, y, nx, ny };
}
