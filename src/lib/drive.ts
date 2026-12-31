import { catalogue } from '../data/catalogue.ts';
import { roads } from '../data/roads.ts';

/** Longitude, then latitude, as maps want it. */
export type Point = [number, number];
export type Leg = { points: Point[]; /** Kilometres from the start of the leg to each point. */ km: number[]; from: number; ms: number };
export type Drive = { legs: Leg[]; ms: number };

const byId = new Map(catalogue.map((p) => [p.id, p]));
/** How long the van waits at each stop between two legs. */
const WAIT = 350;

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

/** The road between two places, pin to pin. A pair with no road gets a straight line. */
function road(a: string, b: string): Point[] {
  const pin = (id: string): Point => [byId.get(id)!.lng, byId.get(id)!.lat];
  const forward = roads[`${a}|${b}`];
  const line = forward ? decode(forward) : decode(roads[`${b}|${a}`] ?? '').reverse();
  return [pin(a), ...line, pin(b)];
}

/** Plans the drive through these places in order. Null when there is nowhere to drive to. */
export function planDrive(ids: string[]): Drive | null {
  const legs: Leg[] = [];
  let from = 0;
  for (let i = 1; i < ids.length; i++) {
    if (ids[i] === ids[i - 1]) continue;
    const points = road(ids[i - 1], ids[i]);
    const km = [0];
    for (let n = 1; n < points.length; n++) {
      const [[x1, y1], [x2, y2]] = [points[n - 1], points[n]];
      km.push(km[n - 1] + Math.hypot(y2 - y1, (x2 - x1) * Math.cos((y1 * Math.PI) / 180)) * 111);
    }
    const ms = Math.min(Math.max(km[km.length - 1] * 45, 2200), 6500);
    legs.push({ points, km, from, ms });
    from += ms + WAIT;
  }
  return legs.length ? { legs, ms: from - WAIT } : null;
}

/** Where the van is after `ms`: the road behind it, and whether it faces west. */
export function driveAt({ legs }: Drive, ms: number): { line: Point[]; at: Point; west: boolean } {
  let now = legs.length - 1;
  while (now > 0 && ms < legs[now].from) now--;
  const leg = legs[now];
  const part = Math.min(Math.max((ms - leg.from) / leg.ms, 0), 1);
  // Pulls away gently and slows down before each stop.
  const gone = part * part * (3 - 2 * part) * leg.km[leg.km.length - 1];
  let n = leg.km.findIndex((x) => x >= gone);
  if (n < 1) n = 1;
  const [a, b] = [leg.points[n - 1], leg.points[n]];
  const step = leg.km[n] - leg.km[n - 1];
  const share = step ? (gone - leg.km[n - 1]) / step : 1;
  const at: Point = [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
  // Faces where the leg goes, so it does not flip on every bend.
  const west = leg.points[leg.points.length - 1][0] < leg.points[0][0];
  return { line: [...legs.slice(0, now).flatMap((x) => x.points), ...leg.points.slice(0, n), at], at, west };
}
