export interface RGB { r: number; g: number; b: number; }
export type ColourMapName = 'blueDepth' | 'greenEscape' | 'spectrum' | 'mono';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRGB(a: RGB, b: RGB, t: number): RGB {
  return { r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t) };
}

function multiStop(stops: RGB[], t: number): RGB {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= stops.length - 1) return stops[stops.length - 1];
  return lerpRGB(stops[idx], stops[idx + 1], frac);
}

const blueDepthStops: RGB[] = [
  { r: 4, g: 31, b: 58 },
  { r: 8, g: 70, b: 129 },
  { r: 25, g: 167, b: 206 },
  { r: 43, g: 125, b: 63 },
  { r: 242, g: 193, b: 78 },
];

const greenEscapeStops: RGB[] = [
  { r: 4, g: 43, b: 80 },
  { r: 43, g: 125, b: 63 },
  { r: 63, g: 163, b: 90 },
  { r: 223, g: 241, b: 228 },
  { r: 255, g: 255, b: 255 },
];

const spectrumStops: RGB[] = [
  { r: 4, g: 43, b: 80 },
  { r: 124, g: 77, b: 255 },
  { r: 25, g: 167, b: 206 },
  { r: 43, g: 163, b: 63 },
  { r: 242, g: 193, b: 78 },
  { r: 242, g: 140, b: 56 },
];

export function getColour(map: ColourMapName, t: number): RGB {
  switch (map) {
    case 'blueDepth': return multiStop(blueDepthStops, t);
    case 'greenEscape': return multiStop(greenEscapeStops, t);
    case 'spectrum': return multiStop(spectrumStops, t);
    case 'mono': {
      const v = Math.round(t * 255);
      return { r: v, g: v, b: v };
    }
  }
}
