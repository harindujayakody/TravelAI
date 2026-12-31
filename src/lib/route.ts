import type { ExpressionSpecification } from 'maplibre-gl';
import { catalogue } from '../data/catalogue.ts';
import { roads } from '../data/roads.ts';

/** Longitude, then latitude, as maps want it. */
export type Point = [number, number];
export type Route = { points: Point[]; /** How long it takes to draw. */ ms: number };

const byId = new Map(catalogue.map((p) => [p.id, p]));
const pin = (id: string): Point => [byId.get(id)!.lng, byId.get(id)!.lat];
const apart = ([x1, y1]: Point, [x2, y2]: Point) => Math.hypot(y2 - y1, (x2 - x1) * Math.cos((y1 * Math.PI) / 180)) * 111;

/** Reads a line stored as text: Google's polyline format with 4 decimals, which is about 11 metres. */
function decode(text: string): Point[] {
  const points: Point[] = [];
  const at = [0, 0];
  let i = 0;
  while (i < text.length) {
    for (const axis of [0, 1]) {
      let value = 0;
      let shift = 0;
      let byte;
      do {
        byte = text.charCodeAt(i++) - 63;
        value |= (byte & 31) << shift;
        shift += 5;
      } while (byte >= 32);
      at[axis] += value & 1 ? ~(value >> 1) : value >> 1;
    }
    points.push([at[1] / 1e4, at[0] / 1e4]);
  }
  return points;
}

/** The road between two places, pin to pin. A pair with no road yet gets a straight line, and roads about 1.4 times as long. */
function road(a: string, b: string): { points: Point[]; km: number } {
  const there = roads[`${a}|${b}`];
  const [km, text = ''] = (there ?? roads[`${b}|${a}`] ?? '').split(' ');
  const line = decode(text);
  return { points: [pin(a), ...(there ? line : line.reverse()), pin(b)], km: Number(km) || Math.round(apart(pin(a), pin(b)) * 1.4) };
}

const pairs = (ids: string[]) => ids.slice(1).flatMap((id, i) => (id === ids[i] ? [] : [road(ids[i], id)]));

/** Kilometres by road through these places in order. */
export const roadKm = (ids: string[]) => pairs(ids).reduce((sum, x) => sum + x.km, 0);

/** The road through these places in order. Null when there is nowhere to go. */
export function planRoute(ids: string[]): Route | null {
  const points = pairs(ids).flatMap((x) => x.points);
  if (!points.length) return null;
  return { points, ms: Math.min(2500 + roadKm(ids) * 15, 7000) };
}

/**
 * Colours the first `part` of a line and leaves the rest clear. The whole road is loaded once and only this changes,
 * because sending a longer line for every step was jerky on Android.
 */
export function drawn(part: number, tint: string): ExpressionSpecification {
  if (part >= 1) return ['interpolate', ['linear'], ['line-progress'], 0, tint, 1, tint];
  const clear = 'rgba(0, 0, 0, 0)';
  const at = 0.004 + part * 0.992;
  return ['interpolate', ['linear'], ['line-progress'], 0, part ? tint : clear, at - 0.003, part ? tint : clear, at, clear];
}
