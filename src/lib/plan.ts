import { catalogue, type Kind } from '../data/catalogue.ts';
import type { Stop } from '../data/trips.ts';

/** Shared with ai-server, so both sides follow the same rules. */
export type Answers = { days: number; from: string; interests: Kind[]; pace: 'relaxed' | 'full'; note: string };
export type Plan = { days: { id: string; why: string }[][] };
export const MAX_DAYS = 7;

const byId = new Map(catalogue.map((p) => [p.id, p]));

/** Checks an AI plan: known places only, none twice, and something on every day. */
export function readPlan(days: unknown, count: number): Plan | null {
  if (!Array.isArray(days) || days.length !== count) return null;
  const used = new Set<string>();
  const plan = days.map((stops: unknown) =>
    (Array.isArray(stops) ? stops : []).flatMap((stop: { id?: unknown; why?: unknown } | null) => {
      if (typeof stop?.id !== 'string' || typeof stop.why !== 'string' || !byId.has(stop.id) || used.has(stop.id)) return [];
      used.add(stop.id);
      return [{ id: stop.id, why: stop.why.trim().slice(0, 200) }];
    }),
  );
  return plan.every((stops) => stops.length) ? { days: plan } : null;
}

/** Road distance to the nearest 10 km, guessed from the map: Sri Lankan roads are roughly 1.4 times the straight line. */
export function roughKm(ids: string[]): number {
  let km = 0;
  for (let i = 1; i < ids.length; i++) {
    const a = byId.get(ids[i - 1])!;
    const b = byId.get(ids[i])!;
    km += Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180)) * 111 * 1.4;
  }
  return Math.round(km / 10) * 10;
}

/** Puts the plan after the stops each day already has, leaving out places that are in the tour. */
export function addPlan(days: Stop[][], plan: Plan, now = Date.now()): Stop[][] {
  const have = new Set(days.flat().map((x) => x.placeId));
  return Array.from({ length: Math.max(days.length, plan.days.length) }, (_, d) => [
    ...(days[d] ?? []),
    ...(plan.days[d] ?? []).flatMap(({ id }, i) => (have.has(id) ? [] : [{ id: `s${now}-${d}-${i}`, placeId: id, name: byId.get(id)!.name, time: '' }])),
  ]);
}
